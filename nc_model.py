from ultralytics import YOLO

model = YOLO("best.pt")

class_names = model.names

print(f"Class names: {class_names}")
print(f"Number of classes: {len(class_names)}")

