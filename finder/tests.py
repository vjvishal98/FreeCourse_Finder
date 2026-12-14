import json
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import Client, TestCase
from django.urls import reverse
from .models import Course, Platform, LearningItem

class FinderTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_courses', verbosity=0)
        cls.user = get_user_model().objects.create_user(username='learner', password='Test-password-482!')
        cls.other = get_user_model().objects.create_user(username='other', password='Test-password-483!')
        cls.course = Course.objects.first()
    def test_catalog_and_seed_idempotency(self):
        self.assertEqual(Course.objects.count(),75)
        self.assertEqual(Platform.objects.count(),38)
        call_command('seed_courses', verbosity=0)
        self.assertEqual(Course.objects.count(),75)
        self.assertContains(self.client.get(reverse('home')), 'FreeCourse')
    def test_search_api(self):
        response=self.client.get(reverse('course_api'),{'q':'Python','level':'Beginner'})
        self.assertEqual(response.status_code,200)
        data=response.json()['courses'];self.assertTrue(data)
        self.assertTrue(all(c['level']=='Beginner' for c in data))
        self.assertTrue(all('python' in ' '.join([c['title'],c['description'],c['category'],c['provider']]).lower() for c in data))
    def update(self,status):
        return self.client.post(reverse('update_learning',args=[self.course.pk]), json.dumps({'status':status}), content_type='application/json')
    def test_learning_access_and_isolation(self):
        self.assertEqual(self.update('saved').status_code,401)
        self.client.force_login(self.user)
        self.assertEqual(self.update('saved').status_code,200)
        self.assertEqual(self.update('completed').status_code,200)
        self.assertEqual(LearningItem.objects.get(user=self.user,course=self.course).status,'completed')
        self.assertEqual(self.update('nonsense').status_code,400)
        self.assertContains(self.client.get(reverse('dashboard')), '100%')
        self.client.force_login(self.other)
        self.assertEqual(self.client.get(reverse('course_api'),{'saved':1}).json()['courses'],[])
        self.assertEqual(self.update('remove').status_code,200)
        self.assertTrue(LearningItem.objects.filter(user=self.user,course=self.course).exists())
        self.client.force_login(self.user)
        self.assertEqual(self.update('remove').status_code,200)
        self.assertFalse(LearningItem.objects.filter(user=self.user,course=self.course).exists())
    def test_csrf_and_methods(self):
        c=Client(enforce_csrf_checks=True);c.force_login(self.user)
        url=reverse('update_learning',args=[self.course.pk])
        self.assertEqual(c.get(url).status_code,405)
        self.assertEqual(c.post(url,{'status':'saved'}).status_code,403)
    def test_signup_login_dashboard(self):
        self.assertEqual(self.client.get(reverse('dashboard')).status_code,302)
        response=self.client.post(reverse('signup'),{'username':'newlearner','password1':'New-learner-48!','password2':'New-learner-48!'})
        self.assertRedirects(response,reverse('home'))
        self.assertEqual(self.client.get(reverse('dashboard')).status_code,200)
        self.assertEqual(self.client.post(reverse('logout')).status_code,302)
