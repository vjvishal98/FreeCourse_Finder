import json
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_GET, require_POST
from .models import Course, Platform, LearningItem

def course_data(qs):
    return [{'id': c.pk, 'provider': c.provider.name, 'title': c.title, 'category': c.category, 'level': c.level, 'access': c.access, 'url': c.url, 'description': c.description} for c in qs.select_related('provider')]

def learning_data(user):
    return {str(c): s for c,s in LearningItem.objects.filter(user=user).values_list('course_id','status')} if user.is_authenticated else {}

@require_GET
def home(request):
    return render(request, 'finder/index.html', {'courses':course_data(Course.objects.all()), 'platforms':list(Platform.objects.order_by('pk').values('name','url','domain','mark')), 'learning':learning_data(request.user), 'signed_in':request.user.is_authenticated})

@require_GET
def search_api(request):
    qs = Course.objects.all()
    for token in request.GET.get('q','')[:200].split():
        qs = qs.filter(Q(title__icontains=token)|Q(description__icontains=token)|Q(provider__name__icontains=token)|Q(category__icontains=token))
    for key, field in [('category','category'),('platform','provider__name'),('level','level')]:
        if request.GET.get(key): qs = qs.filter(**{field:request.GET[key]})
    access = request.GET.get('access')
    if access: qs = qs.filter(access__in=['free','cert']) if access=='free' else qs.filter(access=access)
    if request.GET.get('saved')=='1':
        qs = qs.filter(learning_items__user=request.user) if request.user.is_authenticated else qs.none()
    sort = request.GET.get('sort')
    if sort=='az': qs = qs.order_by('title','pk')
    if sort=='platform': qs = qs.order_by('provider__name','pk')
    return JsonResponse({'courses':course_data(qs)})

@require_POST
def update_learning(request, course_id):
    if not request.user.is_authenticated:
        return JsonResponse({'error':'Sign in to save learning progress.'}, status=401)
    course = get_object_or_404(Course, pk=course_id)
    try:
        payload = json.loads(request.body)
        status = payload.get('status')
    except (ValueError, AttributeError):
        return JsonResponse({'error':'Invalid request.'},status=400)
    if status == 'remove':
        LearningItem.objects.filter(user=request.user, course=course).delete()
    elif status in dict(LearningItem.STATUSES):
        LearningItem.objects.update_or_create(user=request.user, course=course, defaults={'status':status})
    else:
        return JsonResponse({'error':'Invalid status.'},status=400)
    return JsonResponse({'learning':learning_data(request.user)})

def signup(request):
    if request.user.is_authenticated: return redirect('home')
    form = UserCreationForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        login(request, form.save()); return redirect('home')
    return render(request,'registration/signup.html',{'form':form})

@login_required
@require_GET
def dashboard(request):
    items = list(LearningItem.objects.filter(user=request.user).select_related('course__provider'))
    counts = {k:sum(item.status==k for item in items) for k in ['saved','learning','completed']}
    return render(request,'finder/dashboard.html',{'items':items,'counts':counts,'total':len(items),'percent':round(100*counts['completed']/len(items)) if items else 0})
