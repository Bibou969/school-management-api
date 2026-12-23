
import { env } from '../config/env';
import { AppError } from '../utils/errors';

export interface CourseSummaryInput {
  id: number;
  title: string;
  description: string | null;
  price: number;
  duration_hours: number;
  instructor_name?: string | null;
}

export async function generateCourseSummary(
  course: CourseSummaryInput
): Promise<string> {
  if (!env.openaiApiKey) {
    throw new AppError(
      'OPENAI_API_KEY manquante. Configurez votre clé Gemini dans le fichier .env.',
      503
    );
  }

  const endpoint =
    `${env.openaiBaseUrl.replace(/\/$/, '')}/chat/completions`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: env.openaiModel,
      messages: [
        {
          role: 'system',
          content:
            'Tu es un assistant pédagogique. Rédige une description professionnelle, claire et attractive en français.',
        },
        {
          role: 'user',
          content: `
Rédige une description détaillée de cette formation :

Titre : ${course.title}
Formateur : ${course.instructor_name || 'Non précisé'}
Durée : ${course.duration_hours} heures
Prix : ${course.price} €
Description initiale : ${course.description || 'Aucune description'}

Présente les objectifs, les compétences acquises et le public cible.
          `,
        },
      ],
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new AppError(
      `Erreur fournisseur IA (${response.status}): ${errorText}`,
      502
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };

  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new AppError('Réponse IA vide', 502);
  }

  return content;
}
