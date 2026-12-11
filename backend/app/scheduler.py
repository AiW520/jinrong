"""Celery Beat shares the worker app and task registry."""

from app.worker import celery_app

if __name__ == "__main__":
    celery_app.start(["beat", "--loglevel=info"])
