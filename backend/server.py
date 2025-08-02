from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import asyncio
import aiohttp
from datetime import datetime, timedelta
import uuid
import json
import os
from motor.motor_asyncio import AsyncIOMotorClient
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image as RLImage
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.lib.enums import TA_CENTER, TA_LEFT
import io
import base64

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(MONGO_URL)
db = client.course_platform

# Pydantic models
class Course(BaseModel):
    id: str
    title: Dict[str, str]  # multilingual titles
    description: Dict[str, str]  # multilingual descriptions
    category: str
    difficulty: str  # easy, difficult, hard, hyper
    duration: str
    language: List[str]
    instructor: str
    rating: float
    students_count: int
    image_url: str
    tags: List[str]
    lessons: List[Dict[str, Any]]

class Goal(BaseModel):
    id: str
    user_id: str
    title: Dict[str, str]
    description: Dict[str, str]
    target_courses: int
    completed_courses: int
    target_date: str
    created_at: str
    status: str  # active, completed, paused

class Certificate(BaseModel):
    id: str
    user_id: str
    course_id: str
    student_name: str
    course_title: str
    completion_date: str
    instructor_name: str

# Mock data generator
async def generate_mock_courses():
    """Generate 5000+ mock courses"""
    categories = ["Programming", "Design", "Business", "Marketing", "Data Science", 
                  "AI & Machine Learning", "Web Development", "Mobile Development", 
                  "Cybersecurity", "Cloud Computing", "DevOps", "Photography", 
                  "Video Editing", "Music Production", "Language Learning", 
                  "Personal Development", "Finance", "Health & Fitness"]
    
    difficulties = ["easy", "difficult", "hard", "hyper"]
    languages = ["en", "pt", "es", "fr", "de", "it", "ja", "ko", "zh"]
    
    image_urls = [
        "https://images.unsplash.com/photo-1501504905252-473c47e087f8",
        "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b",
        "https://images.unsplash.com/photo-1497633762265-9d179a990aa6",
        "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
        "https://images.unsplash.com/photo-1434030216411-0b793f4b4173",
        "https://images.unsplash.com/photo-1597933471507-1ca5765185d8"
    ]
    
    instructors = ["Maria Silva", "John Smith", "Carlos Rodriguez", "Anne Dubois", 
                   "Hans Mueller", "Isabella Romano", "Takeshi Yamamoto", "Kim Lee", 
                   "Zhang Wei", "Ahmed Hassan", "Sarah Johnson", "Pedro Santos"]
    
    courses = []
    for i in range(5500):  # Generate 5500 courses
        course_id = str(uuid.uuid4())
        category = categories[i % len(categories)]
        difficulty = difficulties[i % len(difficulties)]
        instructor = instructors[i % len(instructors)]
        
        # Multilingual titles and descriptions
        titles = {
            "en": f"Master {category} - Advanced Course {i+1}",
            "pt": f"Domine {category} - Curso Avançado {i+1}",
            "es": f"Domina {category} - Curso Avanzado {i+1}",
            "fr": f"Maîtrisez {category} - Cours Avancé {i+1}"
        }
        
        descriptions = {
            "en": f"Comprehensive {category} course covering advanced concepts and practical applications. Perfect for {difficulty} level learners.",
            "pt": f"Curso abrangente de {category} cobrindo conceitos avançados e aplicações práticas. Perfeito para estudantes de nível {difficulty}.",
            "es": f"Curso completo de {category} que cubre conceptos avanzados y aplicaciones prácticas. Perfecto para estudiantes de nivel {difficulty}.",
            "fr": f"Cours complet de {category} couvrant des concepts avancés et des applications pratiques. Parfait pour les étudiants de niveau {difficulty}."
        }
        
        course = {
            "id": course_id,
            "title": titles,
            "description": descriptions,
            "category": category,
            "difficulty": difficulty,
            "duration": f"{(i % 20) + 5} hours",
            "language": languages[:((i % 5) + 1)],
            "instructor": instructor,
            "rating": round(3.5 + (i % 15) / 10, 1),
            "students_count": (i * 47) % 10000 + 100,
            "image_url": image_urls[i % len(image_urls)],
            "tags": [category.lower(), difficulty, f"tag{i%10}"],
            "lessons": [
                {"id": f"lesson_{j}", "title": f"Lesson {j+1}", "duration": f"{j+5} min", "completed": False}
                for j in range((i % 15) + 5)
            ]
        }
        courses.append(course)
    
    return courses

# Initialize database with mock data
@app.on_event("startup")
async def startup_event():
    # Check if courses collection is empty
    course_count = await db.courses.count_documents({})
    if course_count == 0:
        print("Generating mock courses...")
        courses = await generate_mock_courses()
        await db.courses.insert_many(courses)
        print(f"Generated {len(courses)} mock courses")
    
    # Create indexes for better performance
    await db.courses.create_index("category")
    await db.courses.create_index("difficulty")
    await db.courses.create_index("rating")
    await db.goals.create_index("user_id")
    await db.certificates.create_index("user_id")

# Routes
@app.get("/api/courses")
async def get_courses(
    skip: int = 0,
    limit: int = 20,
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    language: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = "rating"
):
    """Get courses with filters and pagination"""
    filter_query = {}
    
    if category:
        filter_query["category"] = category
    if difficulty:
        filter_query["difficulty"] = difficulty
    if language:
        filter_query["language"] = {"$in": [language]}
    if search:
        filter_query["$or"] = [
            {"title.en": {"$regex": search, "$options": "i"}},
            {"title.pt": {"$regex": search, "$options": "i"}},
            {"title.es": {"$regex": search, "$options": "i"}},
            {"description.en": {"$regex": search, "$options": "i"}},
            {"instructor": {"$regex": search, "$options": "i"}},
            {"tags": {"$in": [search]}}
        ]
    
    sort_order = -1 if sort_by in ["rating", "students_count"] else 1
    sort_field = sort_by if sort_by else "rating"
    
    cursor = db.courses.find(filter_query, {"_id": 0}).sort(sort_field, sort_order).skip(skip).limit(limit)
    courses = await cursor.to_list(length=limit)
    
    total_count = await db.courses.count_documents(filter_query)
    
    return {
        "courses": courses,
        "total": total_count,
        "has_more": (skip + limit) < total_count
    }

@app.get("/api/courses/{course_id}")
async def get_course(course_id: str):
    """Get single course details"""
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

@app.get("/api/categories")
async def get_categories():
    """Get all available categories"""
    categories = await db.courses.distinct("category")
    return {"categories": categories}

@app.get("/api/stats")
async def get_platform_stats():
    """Get platform statistics"""
    total_courses = await db.courses.count_documents({})
    total_students = await db.courses.aggregate([
        {"$group": {"_id": None, "total": {"$sum": "$students_count"}}}
    ]).to_list(1)
    
    categories_count = len(await db.courses.distinct("category"))
    languages_count = len(await db.courses.distinct("language"))
    
    return {
        "total_courses": total_courses,
        "total_students": total_students[0]["total"] if total_students else 0,
        "categories": categories_count,
        "languages": languages_count
    }

# Goals endpoints
@app.post("/api/goals")
async def create_goal(goal_data: dict):
    """Create a new learning goal"""
    goal_id = str(uuid.uuid4())
    goal = {
        "id": goal_id,
        "user_id": goal_data.get("user_id", "anonymous"),
        "title": goal_data["title"],
        "description": goal_data["description"],
        "target_courses": goal_data["target_courses"],
        "completed_courses": 0,
        "target_date": goal_data["target_date"],
        "created_at": datetime.now().isoformat(),
        "status": "active"
    }
    
    await db.goals.insert_one(goal)
    return {"message": "Goal created successfully", "goal_id": goal_id}

@app.get("/api/goals")
async def get_goals(user_id: str = "anonymous"):
    """Get user goals"""
    goals = await db.goals.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return {"goals": goals}

# Certificate generation and download
def generate_certificate_pdf(student_name: str, course_title: str, instructor_name: str, completion_date: str):
    """Generate certificate PDF"""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=1*inch)
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=30,
        alignment=TA_CENTER,
        textColor=colors.darkblue
    )
    
    subtitle_style = ParagraphStyle(
        'CustomSubtitle',
        parent=styles['Heading2'],
        fontSize=16,
        spaceAfter=20,
        alignment=TA_CENTER,
        textColor=colors.black
    )
    
    content_style = ParagraphStyle(
        'CustomContent',
        parent=styles['Normal'],
        fontSize=14,
        spaceAfter=15,
        alignment=TA_CENTER,
        textColor=colors.black
    )
    
    # Certificate content
    story = []
    
    # Title
    story.append(Paragraph("CERTIFICATE OF COMPLETION", title_style))
    story.append(Spacer(1, 30))
    
    # This certifies that
    story.append(Paragraph("This certifies that", content_style))
    story.append(Spacer(1, 20))
    
    # Student name
    story.append(Paragraph(f"<b>{student_name}</b>", subtitle_style))
    story.append(Spacer(1, 30))
    
    # Has successfully completed
    story.append(Paragraph("has successfully completed the course", content_style))
    story.append(Spacer(1, 20))
    
    # Course title
    story.append(Paragraph(f"<b>{course_title}</b>", subtitle_style))
    story.append(Spacer(1, 30))
    
    # Instructor and date
    story.append(Paragraph(f"Instructor: {instructor_name}", content_style))
    story.append(Paragraph(f"Date of Completion: {completion_date}", content_style))
    story.append(Spacer(1, 50))
    
    # Footer
    story.append(Paragraph("EduPlatform - Free Learning for Everyone", content_style))
    
    doc.build(story)
    buffer.seek(0)
    return buffer

@app.post("/api/certificates/generate")
async def generate_certificate(cert_data: dict):
    """Generate and save certificate"""
    certificate_id = str(uuid.uuid4())
    certificate = {
        "id": certificate_id,
        "user_id": cert_data.get("user_id", "anonymous"),
        "course_id": cert_data["course_id"],
        "student_name": cert_data["student_name"],
        "course_title": cert_data["course_title"],
        "completion_date": datetime.now().strftime("%Y-%m-%d"),
        "instructor_name": cert_data["instructor_name"]
    }
    
    await db.certificates.insert_one(certificate)
    return {"message": "Certificate generated", "certificate_id": certificate_id}

@app.get("/api/certificates/{certificate_id}/download")
async def download_certificate(certificate_id: str):
    """Download certificate PDF"""
    certificate = await db.certificates.find_one({"id": certificate_id}, {"_id": 0})
    if not certificate:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    pdf_buffer = generate_certificate_pdf(
        certificate["student_name"],
        certificate["course_title"],
        certificate["instructor_name"],
        certificate["completion_date"]
    )
    
    return Response(
        content=pdf_buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=certificate_{certificate_id}.pdf"}
    )

@app.get("/api/certificates")
async def get_certificates(user_id: str = "anonymous"):
    """Get user certificates"""
    certificates = await db.certificates.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return {"certificates": certificates}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)