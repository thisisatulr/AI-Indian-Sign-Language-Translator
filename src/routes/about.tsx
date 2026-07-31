import { createFileRoute } from "@tanstack/react-router";
import { Cpu, Eye, Hand, Layers } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About SignSetu — How the ISL Translator Works" },
      {
        name: "description",
        content:
          "Learn how SignSetu recognises Indian Sign Language gestures from webcam frames, scores confidence and builds sentences.",
      },
      { property: "og:title", content: "About SignSetu — How the ISL Translator Works" },
      {
        property: "og:description",
        content:
          "The pipeline behind SignSetu: webcam capture, hand landmarks, gesture classification and sentence assembly.",
      },
    ],
  }),
  component: About,
});

const steps = [
  {
    icon: Eye,
    title: "Capture",
    body: "The browser grabs a frame from your webcam every few hundred milliseconds using react-webcam.",
  },
  {
    icon: Hand,
    title: "Landmarks",
    body: "The backend extracts hand and finger keypoints, normalising for distance, tilt and lighting.",
  },
  {
    icon: Cpu,
    title: "Classify",
    body: "A trained model maps the landmark sequence to an Indian Sign Language label with a confidence score.",
  },
  {
    icon: Layers,
    title: "Assemble",
    body: "Stable, high-confidence predictions are appended to the sentence builder so full phrases emerge.",
  },
];

function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
        Bridging conversations with <span className="text-gradient">Indian Sign Language</span>
      </h1>
      <p className="mt-5 text-base leading-relaxed text-muted-foreground">
        Over a million people in India use sign language every day, yet most digital interfaces
        assume speech or typing. SignSetu is a frontend for an ISL recognition model that makes
        signing a first-class input — fast enough to feel like a conversation, transparent enough
        that you always know how sure the model is.
      </p>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {steps.map((step, index) => (
          <article key={step.title} className="surface-panel p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <step.icon className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Step {index + 1}
              </span>
            </div>
            <h2 className="mt-4 font-display text-lg font-bold">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
          </article>
        ))}
      </div>

      <section className="surface-panel mt-10 p-6">
        <h2 className="font-display text-lg font-bold">Privacy</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The camera only runs when you start it, and frames leave the device solely to reach the
          configured prediction API. Nothing is recorded locally, and stopping the camera ends all
          capture immediately.
        </p>
      </section>
    </div>
  );
}
