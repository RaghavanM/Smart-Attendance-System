import pickle
from pathlib import Path

import numpy as np

CV2_AVAILABLE = False
FACE_RECOGNITION_AVAILABLE = False

try:
    import cv2
    CV2_AVAILABLE = True
    _face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    )
except ImportError:
    _face_cascade = None

try:
    import face_recognition
    FACE_RECOGNITION_AVAILABLE = True
except ImportError:
    face_recognition = None


def _bytes_to_rgb(image_bytes):
    if not CV2_AVAILABLE:
        raise RuntimeError('OpenCV is not installed. Run: pip install opencv-python-headless')
    nparr = np.frombuffer(image_bytes, np.uint8)
    bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if bgr is None:
        raise ValueError('Could not decode image.')
    return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)


def _path_to_rgb(image_path):
    if not CV2_AVAILABLE:
        raise RuntimeError('OpenCV is not installed.')
    bgr = cv2.imread(image_path)
    if bgr is None:
        raise ValueError('Could not read image file.')
    return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)


def _opencv_face_vector(rgb_image):
    """128x128 grayscale face descriptor using Haar cascades (no dlib required)."""
    gray = cv2.cvtColor(rgb_image, cv2.COLOR_RGB2GRAY)
    faces = _face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
    if len(faces) == 0:
        return None
    x, y, w, h = max(faces, key=lambda f: f[2] * f[3])
    face_roi = gray[y:y + h, x:x + w]
    face_roi = cv2.resize(face_roi, (128, 128))
    vector = face_roi.flatten().astype(np.float32) / 255.0
    return vector


def encode_face_from_image(image_path):
    rgb = _path_to_rgb(image_path)
    if FACE_RECOGNITION_AVAILABLE:
        encodings = face_recognition.face_encodings(rgb)
        if not encodings:
            raise ValueError('No face detected in the image.')
        return encodings[0]
    vector = _opencv_face_vector(rgb)
    if vector is None:
        raise ValueError('No face detected in the image.')
    return vector


def encode_face_from_bytes(image_bytes):
    rgb = _bytes_to_rgb(image_bytes)
    if FACE_RECOGNITION_AVAILABLE:
        encodings = face_recognition.face_encodings(rgb)
        if not encodings:
            raise ValueError('No face detected.')
        return encodings[0]
    vector = _opencv_face_vector(rgb)
    if vector is None:
        raise ValueError('No face detected.')
    return vector


def save_encoding(encoding, file_path):
    Path(file_path).parent.mkdir(parents=True, exist_ok=True)
    with open(file_path, 'wb') as f:
        pickle.dump(encoding, f)


def load_encoding(file_path):
    with open(file_path, 'rb') as f:
        return pickle.load(f)


def match_faces(known_encodings, unknown_encoding, tolerance=0.5):
    if not known_encodings:
        return None, 1.0

    sample = known_encodings[0]
    use_opencv = getattr(sample, 'size', 0) > 1000 or len(np.asarray(sample).flatten()) > 1000

    if not use_opencv and FACE_RECOGNITION_AVAILABLE:
        distances = face_recognition.face_distance(known_encodings, unknown_encoding)
        best_idx = int(np.argmin(distances))
        best_distance = float(distances[best_idx])
        if best_distance <= tolerance:
            return best_idx, best_distance
        return None, best_distance

    opencv_tolerance = 0.35
    unknown = np.asarray(unknown_encoding).flatten()
    best_idx = None
    best_distance = float('inf')
    for i, known in enumerate(known_encodings):
        dist = float(np.linalg.norm(np.asarray(known).flatten() - unknown))
        if dist < best_distance:
            best_distance = dist
            best_idx = i
    if best_idx is not None and best_distance <= opencv_tolerance:
        return best_idx, best_distance
    return None, best_distance


def load_all_student_encodings(students_with_face_data):
    encodings = []
    student_ids = []
    for face_data in students_with_face_data:
        if face_data.encoding_file:
            try:
                enc = load_encoding(face_data.encoding_file.path)
                encodings.append(enc)
                student_ids.append(face_data.student_id)
            except Exception:
                continue
    return encodings, student_ids


def detect_faces_in_frame(frame_bytes):
    rgb = _bytes_to_rgb(frame_bytes)
    results = []

    if FACE_RECOGNITION_AVAILABLE:
        face_locations = face_recognition.face_locations(rgb)
        face_encodings = face_recognition.face_encodings(rgb, face_locations)
        return list(zip(face_locations, face_encodings))

    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    faces = _face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
    for (x, y, w, h) in faces:
        face_roi = gray[y:y + h, x:x + w]
        face_roi = cv2.resize(face_roi, (128, 128))
        vector = face_roi.flatten().astype(np.float32) / 255.0
        results.append(((y, x + w, y + h, x), vector))
    return results


def face_engine_status():
    if FACE_RECOGNITION_AVAILABLE:
        return 'face_recognition'
    if CV2_AVAILABLE:
        return 'opencv'
    return 'unavailable'
