"""
SQLite -> Neon PostgreSQL Migration Count & Relationship Verification Script.

Usage:
  1. On SQLite (local default, DATABASE_URL unset):
       python verify_migration_counts.py --export sqlite_counts.json
  2. On Neon PostgreSQL (with DATABASE_URL set):
       python verify_migration_counts.py --compare sqlite_counts.json
"""
import argparse
import json
import os
import sys

import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'polarsphere.settings')
django.setup()

from django.apps import apps
from django.db import connection
from accounts.models import User
from research.models import Category, Paper, Bookmark, ResearchResource
from climate.models import (
    SeaIceReading,
    TemperatureReading,
    DataSourceLog,
    ClimateDataset,
    UserClimateUpload,
    SavedClimateAnalysis,
)
from community.models import (
    Community,
    CommunityMembership,
    Thread,
    Comment,
    Question,
    Poll,
    Choice,
    Vote,
    Report,
)
from events.models import Event, Registration
from learning.models import Topic, Quiz, QuizQuestion, Attempt
from media_center.models import Photo, Video, Story, StoryDay
from observatory.models import Station, Route, Zone
from core.models import Subscriber, NewsItem, Testimonial

MODEL_LIST = [
    User,
    Category, Paper, Bookmark, ResearchResource,
    SeaIceReading, TemperatureReading, DataSourceLog, ClimateDataset, UserClimateUpload, SavedClimateAnalysis,
    Community, CommunityMembership, Thread, Comment, Question, Poll, Choice, Vote, Report,
    Event, Registration,
    Topic, Quiz, QuizQuestion, Attempt,
    Photo, Video, Story, StoryDay,
    Station, Route, Zone,
    Subscriber, NewsItem, Testimonial,
]


def collect_snapshot():
    counts = {}
    for model in MODEL_LIST:
        label = f"{model._meta.app_label}.{model._meta.model_name}"
        counts[label] = model.objects.count()

    relationships = {
        'admin_users_count': User.objects.filter(is_staff=True).count(),
        'superusers_count': User.objects.filter(is_superuser=True).count(),
        'bookmarks_with_valid_fk': Bookmark.objects.select_related('user', 'paper').count(),
        'saved_analyses_with_valid_upload': SavedClimateAnalysis.objects.select_related('user', 'upload').count(),
        'event_registrations_with_valid_fk': Registration.objects.select_related('user', 'event').count(),
        'community_memberships_with_valid_fk': CommunityMembership.objects.select_related('user', 'community').count(),
        'quiz_questions_with_valid_quiz': QuizQuestion.objects.select_related('quiz').count(),
    }

    return {
        'database_engine': connection.vendor,
        'counts': counts,
        'relationships': relationships,
    }


def main():
    parser = argparse.ArgumentParser(description='Verify SQLite -> PostgreSQL migration counts & FKs.')
    parser.add_argument('--export', help='Write model count snapshot JSON from current database.')
    parser.add_argument('--compare', help='Compare current database counts against exported SQLite JSON.')
    args = parser.parse_args()

    snap = collect_snapshot()
    print(f"Database vendor: {snap['database_engine']}")

    if args.export:
        with open(args.export, 'w', encoding='utf-8') as f:
            json.dump(snap, f, indent=2)
        print(f"Exported {len(snap['counts'])} model counts to {args.export}")
        return 0

    if args.compare:
        with open(args.compare, 'r', encoding='utf-8') as f:
            expected = json.load(f)

        mismatches = []
        for label, exp_count in expected['counts'].items():
            cur_count = snap['counts'].get(label, -1)
            status = 'OK' if cur_count == exp_count else 'MISMATCH'
            if status != 'OK':
                mismatches.append((label, exp_count, cur_count))
            print(f"  [{status}] {label}: expected={exp_count}, actual={cur_count}")

        print("\nRelationship integrity checks:")
        for rkey, exp_val in expected['relationships'].items():
            cur_val = snap['relationships'].get(rkey, -1)
            status = 'OK' if cur_val == exp_val else 'MISMATCH'
            if status != 'OK':
                mismatches.append((rkey, exp_val, cur_val))
            print(f"  [{status}] {rkey}: expected={exp_val}, actual={cur_val}")

        if mismatches:
            print(f"\nFAILED: {len(mismatches)} mismatch(es) detected.")
            return 1
        print("\nSUCCESS: All model counts and relationship checks match.")
        return 0

    print(json.dumps(snap, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main())
