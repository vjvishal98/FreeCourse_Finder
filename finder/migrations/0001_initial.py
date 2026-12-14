from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [
        migrations.CreateModel(name='Platform', fields=[('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')), ('name',models.CharField(max_length=150,unique=True)), ('url',models.URLField(max_length=500)), ('domain',models.CharField(max_length=250)), ('mark',models.CharField(max_length=12))]),
        migrations.CreateModel(name='Course', fields=[('id',models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name='ID')), ('title',models.CharField(max_length=250)), ('category',models.CharField(db_index=True,max_length=100)), ('level',models.CharField(choices=[('Beginner','Beginner'),('Intermediate','Intermediate'),('Advanced','Advanced'),('All levels','All levels')],max_length=25)), ('access',models.CharField(choices=[('free','Free learning'),('cert','Free certificate'),('audit','Open materials')],max_length=10)), ('url',models.URLField(max_length=500)), ('description',models.TextField()), ('provider',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name='courses',to='finder.platform'))],options={'ordering':['pk']}),
        migrations.CreateModel(name='LearningItem',fields=[('id',models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name='ID')), ('status',models.CharField(choices=[('saved','Saved for later'),('learning','In progress'),('completed','Completed')],default='saved',max_length=12)), ('updated_at',models.DateTimeField(auto_now=True)), ('course',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name='learning_items',to='finder.course')), ('user',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name='learning_items',to=settings.AUTH_USER_MODEL))],options={'ordering':['-updated_at']}),
        migrations.AddConstraint(model_name='learningitem',constraint=models.UniqueConstraint(fields=('user','course'),name='unique_user_course')),
    ]
