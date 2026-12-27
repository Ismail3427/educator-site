import django.db.models.deletion
from django.db import migrations, models


def attach_artifacts_to_messages(apps, schema_editor):
    database = schema_editor.connection.alias
    Message = apps.get_model("model", "Message")

    for model_name in ("Deck", "Quiz", "StudyGuide"):
        artifact_model = apps.get_model("model", model_name)
        artifacts = artifact_model.objects.using(database).all().iterator()
        for artifact in artifacts:
            messages = Message.objects.using(database).filter(
                conversation_id=artifact.conversation_id
            )
            message = messages.filter(
                role="assistant",
                created_at__gte=artifact.created_at,
            ).order_by("created_at", "pk").first()
            if message is None:
                message = messages.filter(role="assistant").order_by(
                    "-created_at", "-pk"
                ).first()
            if message is None:
                message = messages.order_by("-created_at", "-pk").first()
            if message is None:
                raise RuntimeError(
                    f"{model_name} {artifact.pk} has no conversation message to attach to."
                )

            artifact.message_id = message.pk
            artifact.save(using=database, update_fields=["message"])


def restore_conversation_links(apps, schema_editor):
    database = schema_editor.connection.alias
    Message = apps.get_model("model", "Message")

    for model_name in ("Deck", "Quiz", "StudyGuide"):
        artifact_model = apps.get_model("model", model_name)
        artifacts = artifact_model.objects.using(database).all().iterator()
        for artifact in artifacts:
            artifact.conversation_id = Message.objects.using(database).values_list(
                "conversation_id", flat=True
            ).get(pk=artifact.message_id)
            artifact.save(using=database, update_fields=["conversation"])


class Migration(migrations.Migration):
    dependencies = [("model", "0019_message_image")]

    operations = [
        migrations.AddField(
            model_name="deck",
            name="message",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="decks",
                to="model.message",
            ),
        ),
        migrations.AddField(
            model_name="quiz",
            name="message",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="quizzes",
                to="model.message",
            ),
        ),
        migrations.AddField(
            model_name="studyguide",
            name="message",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="study_guides",
                to="model.message",
            ),
        ),
        migrations.RunPython(attach_artifacts_to_messages, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="deck",
            name="message",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="decks",
                to="model.message",
            ),
        ),
        migrations.AlterField(
            model_name="quiz",
            name="message",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="quizzes",
                to="model.message",
            ),
        ),
        migrations.AlterField(
            model_name="studyguide",
            name="message",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="study_guides",
                to="model.message",
            ),
        ),
        migrations.AlterField(
            model_name="deck",
            name="conversation",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                to="model.conversation",
            ),
        ),
        migrations.AlterField(
            model_name="quiz",
            name="conversation",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                to="model.conversation",
            ),
        ),
        migrations.AlterField(
            model_name="studyguide",
            name="conversation",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                to="model.conversation",
            ),
        ),
        migrations.RunPython(migrations.RunPython.noop, restore_conversation_links),
        migrations.RemoveField(model_name="deck", name="conversation"),
        migrations.RemoveField(model_name="quiz", name="conversation"),
        migrations.RemoveField(model_name="studyguide", name="conversation"),
    ]
