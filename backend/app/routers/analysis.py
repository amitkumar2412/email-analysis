from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Analysis, Email
from app.schemas import AnalysisRunResult, AnalysisStatus
from app.services.analyzer import job_status, run_analysis

router = APIRouter(prefix="/analysis", tags=["analysis"])


@router.post("/run", response_model=AnalysisRunResult)
def start_analysis(
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    limit: int | None = None,
):
    pending_count = (
        db.query(func.count(Email.id))
        .outerjoin(Analysis, Analysis.email_id == Email.id)
        .filter(Analysis.id.is_(None))
        .scalar()
    )

    if pending_count and not job_status.running:
        background_tasks.add_task(run_analysis, limit)
        return AnalysisRunResult(status="started", total_pending=pending_count)

    if job_status.running:
        return AnalysisRunResult(status="already_running", total_pending=pending_count or 0)

    return AnalysisRunResult(status="nothing_pending", total_pending=0)


@router.get("/status", response_model=AnalysisStatus)
def get_status():
    return AnalysisStatus(**job_status.to_dict())
