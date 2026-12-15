import type { LessonMaterial } from '@wta/shared';
import { lessonMaterialSchema } from '@wta/shared';
import { z } from 'zod';

const schema = z.array(lessonMaterialSchema);

/** The database holds materials as JSON, so their shape is checked on the way out. */
export const readMaterials = (value: unknown): LessonMaterial[] => schema.parse(value);
