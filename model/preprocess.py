"""
Real-time hand landmark extraction for Indian Sign Language preprocessing.

Captures webcam video, detects up to two hands with MediaPipe, draws landmarks,
and extracts 21 (x, y, z) coordinates per hand for downstream ML pipelines.

Requires MediaPipe >= 1.0 (Tasks API). The legacy mp.solutions API was removed.
"""

from __future__ import annotations

import sys
import time
import urllib.request
from pathlib import Path
from typing import Any

import cv2
import mediapipe as mp
from mediapipe.tasks.python import vision
from mediapipe.tasks.python.vision import drawing_styles, drawing_utils
from mediapipe.tasks.python.vision.hand_landmarker import HandLandmarksConnections

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

CAMERA_INDEX = 0
MAX_NUM_HANDS = 2
MIN_DETECTION_CONFIDENCE = 0.5
MIN_PRESENCE_CONFIDENCE = 0.5
MIN_TRACKING_CONFIDENCE = 0.5
QUIT_KEY = ord("q")

# Default model path (bundled alongside this script)
_MODEL_DIR = Path(__file__).resolve().parent / "assets"
_MODEL_PATH = _MODEL_DIR / "hand_landmarker.task"
_MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/"
    "hand_landmarker/float16/1/hand_landmarker.task"
)


# ---------------------------------------------------------------------------
# Model helpers
# ---------------------------------------------------------------------------


def get_model_path(model_path: Path | None = None) -> Path:
    """
    Return the path to the hand landmarker model, downloading it if missing.

    Args:
        model_path: Optional override path to the .task model file.

    Returns:
        Absolute path to a valid hand_landmarker.task file.

    Raises:
        RuntimeError: If the model cannot be downloaded or found.
    """
    path = model_path or _MODEL_PATH

    if path.is_file():
        return path

    print(f"Model not found at {path}. Downloading...")
    try:
        _MODEL_DIR.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(_MODEL_URL, path)
    except OSError as exc:
        raise RuntimeError(
            f"Failed to download hand landmarker model to {path}: {exc}"
        ) from exc

    if not path.is_file():
        raise RuntimeError(f"Model download completed but file missing at {path}.")

    print(f"Model saved to {path}")
    return path


# ---------------------------------------------------------------------------
# Camera helpers
# ---------------------------------------------------------------------------


def initialize_camera(camera_index: int = CAMERA_INDEX) -> cv2.VideoCapture:
    """
    Open the default (or specified) webcam.

    Args:
        camera_index: OpenCV camera device index.

    Returns:
        An opened VideoCapture object.

    Raises:
        RuntimeError: If the camera cannot be opened or does not return frames.
    """
    cap = cv2.VideoCapture(camera_index)

    if not cap.isOpened():
        raise RuntimeError(
            f"Could not open camera at index {camera_index}. "
            "Check that a webcam is connected and not in use by another app."
        )

    # Verify the camera can actually deliver a frame
    ret, _ = cap.read()
    if not ret:
        cap.release()
        raise RuntimeError(
            f"Camera at index {camera_index} opened but failed to read a frame."
        )

    return cap


def release_camera(cap: cv2.VideoCapture | None) -> None:
    """Safely release the VideoCapture resource."""
    if cap is not None and cap.isOpened():
        cap.release()


# ---------------------------------------------------------------------------
# MediaPipe helpers
# ---------------------------------------------------------------------------


def initialize_hands_detector(
    model_path: Path | None = None,
    max_num_hands: int = MAX_NUM_HANDS,
    min_detection_confidence: float = MIN_DETECTION_CONFIDENCE,
    min_presence_confidence: float = MIN_PRESENCE_CONFIDENCE,
    min_tracking_confidence: float = MIN_TRACKING_CONFIDENCE,
) -> vision.HandLandmarker:
    """
    Create a MediaPipe HandLandmarker configured for two-hand video tracking.

    Uses VIDEO running mode, which is required for sequential webcam frames.

    Args:
        model_path: Path to hand_landmarker.task (auto-downloaded if missing).
        max_num_hands: Maximum number of hands to detect simultaneously.
        min_detection_confidence: Minimum confidence for initial hand detection.
        min_presence_confidence: Minimum confidence that a hand is present.
        min_tracking_confidence: Minimum confidence for frame-to-frame tracking.

    Returns:
        An initialized HandLandmarker instance (use as a context manager).
    """
    resolved_model = get_model_path(model_path)

    options = vision.HandLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(resolved_model)),
        running_mode=vision.RunningMode.VIDEO,
        num_hands=max_num_hands,
        min_hand_detection_confidence=min_detection_confidence,
        min_hand_presence_confidence=min_presence_confidence,
        min_tracking_confidence=min_tracking_confidence,
    )
    return vision.HandLandmarker.create_from_options(options)


def extract_landmarks(hand_landmarks: list[Any]) -> list[list[float]]:
    """
    Extract all 21 hand landmarks as (x, y, z) coordinates.

    MediaPipe returns normalized coordinates:
      - x, y in [0.0, 1.0] relative to image width/height
      - z represents depth (smaller = closer to camera)

    Args:
        hand_landmarks: A list of 21 NormalizedLandmark objects for one hand.

    Returns:
        A list of 21 sub-lists, each containing [x, y, z].
    """
    return [[lm.x, lm.y, lm.z] for lm in hand_landmarks]


def extract_all_hands_landmarks(
    detection_result: vision.HandLandmarkerResult | None,
) -> list[list[list[float]]]:
    """
    Extract landmarks for every detected hand in the current frame.

    Args:
        detection_result: HandLandmarkerResult from the detector, or None.

    Returns:
        A list where each element is one hand's 21-landmark coordinate list.
        Empty list when no hands are detected.
    """
    if detection_result is None or not detection_result.hand_landmarks:
        return []

    return [extract_landmarks(hand) for hand in detection_result.hand_landmarks]


def draw_hand_annotations(
    frame: Any,
    detection_result: vision.HandLandmarkerResult | None,
) -> None:
    """
    Draw hand landmarks and skeletal connections on the frame in-place.

    Args:
        frame: BGR image (numpy array) to annotate.
        detection_result: HandLandmarkerResult from the detector, or None.
    """
    if detection_result is None or not detection_result.hand_landmarks:
        return

    for hand_landmarks in detection_result.hand_landmarks:
        drawing_utils.draw_landmarks(
            frame,
            hand_landmarks,
            HandLandmarksConnections.HAND_CONNECTIONS,
            drawing_styles.get_default_hand_landmarks_style(),
            drawing_styles.get_default_hand_connections_style(),
        )


# ---------------------------------------------------------------------------
# Display helpers
# ---------------------------------------------------------------------------


def draw_fps(frame: Any, fps: float) -> None:
    """
    Overlay the current FPS value on the top-left corner of the frame.

    Args:
        frame: BGR image to annotate in-place.
        fps: Frames per second to display.
    """
    cv2.putText(
        frame,
        f"FPS: {fps:.1f}",
        (10, 30),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.0,
        (0, 255, 0),
        2,
        cv2.LINE_AA,
    )


class FPSCounter:
    """Simple rolling FPS calculator based on elapsed wall-clock time."""

    def __init__(self) -> None:
        self._prev_time = time.perf_counter()

    def tick(self) -> float:
        """
        Update the counter and return the current FPS.

        Returns:
            Estimated frames per second since the last call to tick().
        """
        current_time = time.perf_counter()
        elapsed = current_time - self._prev_time
        self._prev_time = current_time

        if elapsed <= 0:
            return 0.0
        return 1.0 / elapsed


# ---------------------------------------------------------------------------
# Frame processing
# ---------------------------------------------------------------------------


def process_frame(
    frame: Any,
    landmarker: vision.HandLandmarker,
    timestamp_ms: int,
) -> tuple[Any, list[list[list[float]]]]:
    """
    Run hand detection on a single BGR frame.

    Converts the frame to an mp.Image, detects hands, draws annotations,
    and extracts landmark coordinates.

    Args:
        frame: Raw BGR frame from the webcam.
        landmarker: An initialized HandLandmarker in VIDEO mode.
        timestamp_ms: Monotonically increasing timestamp for video mode.

    Returns:
        A tuple of (annotated_bgr_frame, all_hands_landmarks).
    """
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)

    detection_result = landmarker.detect_for_video(mp_image, timestamp_ms)

    # Draw on the original BGR frame for OpenCV display
    annotated_frame = frame.copy()
    landmarks = extract_all_hands_landmarks(detection_result)
    draw_hand_annotations(annotated_frame, detection_result)

    return annotated_frame, landmarks


# ---------------------------------------------------------------------------
# Main loop
# ---------------------------------------------------------------------------


def run_webcam_pipeline(camera_index: int = CAMERA_INDEX) -> None:
    """
    Main webcam loop: capture, detect, annotate, and display hand landmarks.

    Press 'q' to quit. Releases all resources on exit.

    Args:
        camera_index: OpenCV camera device index.
    """
    cap: cv2.VideoCapture | None = None

    try:
        cap = initialize_camera(camera_index)
        fps_counter = FPSCounter()
        frame_timestamp_ms = 0

        with initialize_hands_detector() as landmarker:
            print("Hand landmark extraction started. Press 'q' to quit.")

            while True:
                ret, frame = cap.read()
                if not ret:
                    print("Warning: Failed to read frame from camera. Retrying...")
                    continue

                frame_timestamp_ms += 33  # ~30 fps timestamp increment
                annotated_frame, landmarks = process_frame(
                    frame, landmarker, frame_timestamp_ms
                )
                fps = fps_counter.tick()
                draw_fps(annotated_frame, fps)

                # landmarks is ready for downstream use (logging, saving, etc.)
                # Example: print(f"Detected {len(landmarks)} hand(s)")

                cv2.imshow("ISL Hand Landmark Extraction", annotated_frame)

                if cv2.waitKey(1) & 0xFF == QUIT_KEY:
                    print("Quit key pressed. Exiting...")
                    break

    except RuntimeError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        print("\nInterrupted by user. Exiting...")
    finally:
        release_camera(cap)
        cv2.destroyAllWindows()


def main() -> None:
    """Entry point for the preprocessing script."""
    run_webcam_pipeline()


if __name__ == "__main__":
    main()
