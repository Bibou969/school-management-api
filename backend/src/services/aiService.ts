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

export async function generateCourseSummary(course: CourseSummaryInput): Promise<string> {
  if (!env.openaiApiKey) {
    return `${course.title} (${course.duration_hours}h, ${course.price}€) : formation animée par ${
      course.instructor_name || 'un formateur'
    }. ${course.description || 'Programme pratique orienté backend et architecture.'}`;
  }

  const endpoint = `${env.openaiBaseUrl.replace(/\/$/, '')}/chat/completions`;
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
            'Tu es un assistant pédagogique. Rédige un résumé clair, concis et attractif en français.',
        },
        {
          role: 'user',
          content: `Résume cette formation en 3 à 4 phrases :\nTitre: ${course.title}\nFormateur: ${
            course.instructor_name || 'Non précisé'
          }\nDurée: ${course.duration_hours}h\nPrix: ${course.price}€\nDescription: ${
            course.description || 'Aucune description'
          }`,
        },
      ],
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new AppError(`Erreur fournisseur IA (${response.status}): ${text}`, 502);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new AppError('Réponse IA vide', 502);
  }

  return content;
}