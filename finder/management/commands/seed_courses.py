import json
from pathlib import Path
from django.core.management.base import BaseCommand
from django.db import transaction
from finder.models import Course, Platform
class Command(BaseCommand):
    help = 'Import the original curated course catalog without duplicating rows.'
    @transaction.atomic
    def handle(self, *args, **options):
        data = json.loads((Path(__file__).resolve().parents[2] / 'data' / 'catalog.json').read_text(encoding='utf-8'))
        for item in data['platforms']:
            p = dict(item); name = p.pop('name')
            Platform.objects.update_or_create(name=name, defaults=p)
        for item in data['courses']:
            c = dict(item); c.pop('id'); provider = Platform.objects.get(name=c.pop('provider')); url = c.pop('url')
            Course.objects.get_or_create(provider=provider, url=url, title=c.pop('title'), defaults=c)
        self.stdout.write(self.style.SUCCESS(f'{Course.objects.count()} courses, {Platform.objects.count()} platforms available.'))
