from model.inference import predict


def predict_sign(image):
    result = predict(image)

    return result