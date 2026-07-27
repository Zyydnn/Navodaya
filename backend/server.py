from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List
from datetime import timedelta

from models import (
    CompanyInfo, CompanyInfoUpdate,
    Service, ServiceCreate, ServiceUpdate,
    Project, ProjectCreate, ProjectUpdate,
    ContactMessage, ContactMessageCreate,
    AdminLogin, Token
)
from auth import (
    verify_password, get_password_hash, create_access_token, verify_token,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from seed_data import company_info_seed, services_seed, projects_seed
from db_utils import (
    find_all, find_one_or_404, insert_model,
    update_one_or_404, delete_one_or_404, seed_collection
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Seed database on startup
@app.on_event("startup")
async def startup_db():
    try:
        # Seed admin user if not exists
        admin_user = await db.admin_users.find_one({"username": "admin"})
        if not admin_user:
            hashed_password = get_password_hash("admin")
            await db.admin_users.insert_one({
                "username": "admin",
                "hashedPassword": hashed_password
            })
            logger.info("Admin user created")
        
        # Seed company info if not exists
        company = await db.company_info.find_one()
        if not company:
            await db.company_info.insert_one(company_info_seed)
            logger.info("Company info seeded")
        
        await seed_collection(db.services, services_seed, logger, "Services")
        await seed_collection(db.projects, projects_seed, logger, "Projects")
        
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Error during database initialization: {e}")

# ============ PUBLIC ENDPOINTS ============

@api_router.get("/")
async def root():
    return {"message": "PT Navodaya Multi Solusi API"}

@api_router.get("/company", response_model=CompanyInfo)
async def get_company_info():
    return await find_one_or_404(db.company_info, not_found_detail="Company info not found")

@api_router.get("/services", response_model=List[Service])
async def get_services():
    return await find_all(db.services)

@api_router.get("/services/{service_id}", response_model=Service)
async def get_service(service_id: str):
    return await find_one_or_404(db.services, {"id": service_id}, not_found_detail="Service not found")

@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    return await find_all(db.projects)

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    return await find_one_or_404(db.projects, {"id": project_id}, not_found_detail="Project not found")

@api_router.post("/contact", response_model=ContactMessage)
async def create_contact_message(message: ContactMessageCreate):
    return await insert_model(db.contact_messages, ContactMessage(**message.dict()))

# ============ ADMIN ENDPOINTS ============

@api_router.post("/admin/login", response_model=Token)
async def admin_login(credentials: AdminLogin):
    admin = await db.admin_users.find_one({"username": credentials.username})
    if not admin or not verify_password(credentials.password, admin["hashedPassword"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": credentials.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.put("/admin/company", response_model=CompanyInfo)
async def update_company_info(
    company_update: CompanyInfoUpdate,
    username: str = Depends(verify_token)
):
    return await update_one_or_404(
        db.company_info, {}, company_update, not_found_detail="Company info not found"
    )

@api_router.post("/admin/services", response_model=Service)
async def create_service(
    service: ServiceCreate,
    username: str = Depends(verify_token)
):
    return await insert_model(db.services, Service(**service.dict()))

@api_router.put("/admin/services/{service_id}", response_model=Service)
async def update_service(
    service_id: str,
    service_update: ServiceUpdate,
    username: str = Depends(verify_token)
):
    return await update_one_or_404(
        db.services, {"id": service_id}, service_update, not_found_detail="Service not found"
    )

@api_router.delete("/admin/services/{service_id}")
async def delete_service(
    service_id: str,
    username: str = Depends(verify_token)
):
    return await delete_one_or_404(
        db.services,
        {"id": service_id},
        not_found_detail="Service not found",
        success_message="Service deleted successfully"
    )

@api_router.post("/admin/projects", response_model=Project)
async def create_project(
    project: ProjectCreate,
    username: str = Depends(verify_token)
):
    return await insert_model(db.projects, Project(**project.dict()))

@api_router.put("/admin/projects/{project_id}", response_model=Project)
async def update_project(
    project_id: str,
    project_update: ProjectUpdate,
    username: str = Depends(verify_token)
):
    return await update_one_or_404(
        db.projects, {"id": project_id}, project_update, not_found_detail="Project not found"
    )

@api_router.delete("/admin/projects/{project_id}")
async def delete_project(
    project_id: str,
    username: str = Depends(verify_token)
):
    return await delete_one_or_404(
        db.projects,
        {"id": project_id},
        not_found_detail="Project not found",
        success_message="Project deleted successfully"
    )

@api_router.get("/admin/messages", response_model=List[ContactMessage])
async def get_contact_messages(username: str = Depends(verify_token)):
    return await find_all(db.contact_messages, sort=("createdAt", -1))

@api_router.delete("/admin/messages/{message_id}")
async def delete_contact_message(
    message_id: str,
    username: str = Depends(verify_token)
):
    return await delete_one_or_404(
        db.contact_messages,
        {"id": message_id},
        not_found_detail="Message not found",
        success_message="Contact message deleted successfully"
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
