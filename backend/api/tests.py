from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from .models import User, Project, Task


class AuthTests(APITestCase):
    def setUp(self):
        self.register_url = reverse('register')
        self.login_url = reverse('login')
        self.user_data = {'email': 'test@example.com', 'name': 'Test User', 'password': 'testpass123!', 'password2': 'testpass123!'}

    def test_register_success(self):
        response = self.client.post(self.register_url, self.user_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', response.data)
        self.assertIn('user', response.data)

    def test_register_password_mismatch(self):
        data = {**self.user_data, 'password2': 'wrongpass'}
        response = self.client.post(self.register_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        User.objects.create_user(email='test@example.com', name='Test', password='testpass123!')
        response = self.client.post(self.login_url, {'email': 'test@example.com', 'password': 'testpass123!'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('tokens', response.data)

    def test_login_invalid_credentials(self):
        response = self.client.post(self.login_url, {'email': 'wrong@example.com', 'password': 'wrong'})
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class ProjectTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='user@example.com', name='User', password='pass123!')
        self.client.force_authenticate(user=self.user)

    def test_create_project(self):
        response = self.client.post('/api/projects/', {'title': 'My Project', 'description': 'Desc', 'status': 'active'})
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], 'My Project')

    def test_list_projects(self):
        Project.objects.create(owner=self.user, title='P1', status='active')
        Project.objects.create(owner=self.user, title='P2', status='completed')
        response = self.client.get('/api/projects/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 2)

    def test_filter_projects_by_status(self):
        Project.objects.create(owner=self.user, title='Active', status='active')
        Project.objects.create(owner=self.user, title='Done', status='completed')
        response = self.client.get('/api/projects/?status=active')
        self.assertEqual(response.data['count'], 1)

    def test_search_projects(self):
        Project.objects.create(owner=self.user, title='Alpha Project', status='active')
        Project.objects.create(owner=self.user, title='Beta Project', status='active')
        response = self.client.get('/api/projects/?search=Alpha')
        self.assertEqual(response.data['count'], 1)

    def test_delete_project(self):
        project = Project.objects.create(owner=self.user, title='Delete Me', status='active')
        response = self.client.delete(f'/api/projects/{project.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_cannot_access_other_users_project(self):
        other = User.objects.create_user(email='other@example.com', name='Other', password='pass!')
        project = Project.objects.create(owner=other, title='Private', status='active')
        response = self.client.get(f'/api/projects/{project.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class TaskTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='user@example.com', name='User', password='pass123!')
        self.client.force_authenticate(user=self.user)
        self.project = Project.objects.create(owner=self.user, title='Project', status='active')

    def test_create_task(self):
        response = self.client.post('/api/tasks/', {
            'project': self.project.id,
            'title': 'My Task',
            'description': 'Task desc',
            'status': 'todo',
            'due_date': '2025-12-31'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_filter_tasks_by_status(self):
        Task.objects.create(project=self.project, title='T1', status='todo')
        Task.objects.create(project=self.project, title='T2', status='done')
        response = self.client.get(f'/api/tasks/?project={self.project.id}&status=todo')
        self.assertEqual(len(response.data['results']), 1)

    def test_update_task_status(self):
        task = Task.objects.create(project=self.project, title='Task', status='todo')
        response = self.client.patch(f'/api/tasks/{task.id}/', {'status': 'in-progress'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'in-progress')
