import cv2
import base64
import json
import asyncio
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = YOLO("best.pt")

current_camera = 0 
source_changed = False

class CameraRequest(BaseModel):
    url: str

@app.post("/set_camera")
async def set_camera(req: CameraRequest):
    global current_camera, source_changed
    
    if req.url == "0":
        current_camera = 0
    else:
        current_camera = req.url
        
    source_changed = True
    return {"status": "success", "source": str(current_camera)}

@app.websocket("/ws")
async def video_feed(websocket: WebSocket):
    await websocket.accept()
    global current_camera, source_changed
    
    cap = cv2.VideoCapture(current_camera)
    
    try:
        while True:
            if source_changed:
                cap.release() 
                cap = cv2.VideoCapture(current_camera) 
                source_changed = False

            ret, frame = cap.read()
            if not ret:
                await asyncio.sleep(0.1)
                continue

            results = model(frame, conf=0.45)[0]
            annotated_frame = results.plot()

            stats_dict = {}
            for box in results.boxes:
                conf = float(box.conf[0]) * 100
                cls_id = int(box.cls[0])
                name = model.names[cls_id]
                if name not in stats_dict or conf > stats_dict[name]:
                    stats_dict[name] = round(conf, 1)

            stats = [{"name": k, "confidence": v} for k, v in stats_dict.items()]

            _, buffer = cv2.imencode('.jpg', annotated_frame)
            img_str = base64.b64encode(buffer).decode('utf-8')

            await websocket.send_text(json.dumps({
                "image": img_str,
                "stats": stats
            }))
            
            await asyncio.sleep(0.03)

    except Exception as e:
        print(f"Stream stopped: {e}")
    finally:
        cap.release()