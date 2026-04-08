'''
import streamlit as st
import cv2
from ultralytics import YOLO

st.set_page_config(page_title="SESI-AI", page_icon="☀️", layout="wide")
st.title("Solar Energy Society of India")
st.markdown("### Real time Fault Detection using Computer Vision")

model = YOLO("best.pt")
st.sidebar.header("Settings")
conf_level = st.sidebar.slider("Confidence threshold", 0.0, 1.0, 0.45)

start = st.sidebar.button("Launch Camera")
stop = st.sidebar.button("Stop Camera")

stframe = st.empty()

if start:
    cap = cv2.VideoCapture(0)
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        results = model(frame, conf=conf_level, imgsz=640)
        anot_frame = results[0].plot()
        anot_frame = cv2.cvtColor(anot_frame, cv2.COLOR_BGR2RGB)
        stframe.image(anot_frame, channels = "RGB", use_column_width=True)
    
    cap.release()
    st.write("Camera Dsiconnected")
'''