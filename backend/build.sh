#!/usr/bin/env bash
# Render Build Script for PolarSphere Django Backend
# Note: Production migrations should be applied deliberately via Render Shell or CI
# after database backup & migration plan review: python manage.py migrate
set -o errexit

pip install --upgrade pip
pip install -r requirements.txt
python manage.py collectstatic --noinput
