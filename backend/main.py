from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import students, classes, grades

app = FastAPI(title="学生管理系统 API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(students.router)
app.include_router(classes.router)
app.include_router(grades.router)


@app.get("/")
def root():
    return {"message": "学生管理系统 API 运行中"}
