"""Opt-in actual Redis broker/worker test. Use a dedicated test Redis database."""

import os

import pytest
from celery.contrib.testing.worker import start_worker

from app.worker import celery_app, heartbeat


def test_redis_delivers_real_task():
    url = os.environ.get("TEST_REDIS_URL")
    if not url:
        pytest.skip("TEST_REDIS_URL not set; real queue test was not run")
    old_broker, old_backend = celery_app.conf.broker_url, celery_app.conf.result_backend
    celery_app.conf.update(broker_url=url, result_backend=url, task_default_queue="radar-test")
    try:
        with start_worker(celery_app, pool="solo", perform_ping_check=False):
            result = heartbeat.delay()
            assert result.get(timeout=15)["status"] == "ok"
            result.forget()
    finally:
        celery_app.conf.update(broker_url=old_broker, result_backend=old_backend)
