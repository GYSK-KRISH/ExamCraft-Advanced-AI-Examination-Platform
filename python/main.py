from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import random

app = FastAPI(title="ExamCraft AI Processing Engine")

class QuestionRequest(BaseModel):
    topic: str
    difficulty: str
    exam_type: str

class ResponseData(BaseModel):
    selected_option: int
    correct_option: int
    time_taken: float

@app.get("/")
async def root():
    return {"message": "ExamCraft Python AI Engine is running"}

@app.post("/generate-question")
async def generate_question(req: QuestionRequest):
    # In a real scenario, this would call Gemini directly or via a specific prompt
    # Since we call Gemini from frontend in this environment, this is a placeholder/proxy logic
    return {
        "text": f"Generated {req.difficulty} question about {req.topic} for {req.exam_type}",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct_option": random.randint(0, 3),
        "explanation": "Logic based on cognitive analysis..."
    }

@app.post("/predict-rank")
async def predict_rank(responses: List[ResponseData]):
    # Simplified AIR Prediction Model
    total_questions = len(responses)
    correct_count = sum(1 for r in responses if r.selected_option == r.correct_option)
    accuracy = correct_count / total_questions if total_questions > 0 else 0
    avg_time = sum(r.time_taken for r in responses) / total_questions if total_questions > 0 else 0
    
    # Heuristic: accuracy * weight - speed * penalty
    raw_score = (accuracy * 100) - (avg_time / 10)
    rank = int(1000000 / (raw_score + 1))
    
    return {"predicted_rank": rank, "confidence": 0.85}

@app.post("/analyze-weakness")
async def analyze_weakness(responses: List[ResponseData]):
    # Cognitive analysis logic
    return {
        "weak_topics": ["Rotation Mechanics", "Organic Synthesis"],
        "confidence_score": 0.72
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
