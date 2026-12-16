import { loadLesson as load } from "./lib/load.server";
import { runLessonAction as act } from "./lib/act.server";
import type { LessonParams } from "./lib/params.server";

/**
 * Everything the lesson page shows: a locked preview for someone who cannot
 * view the course, or the full lesson. Throws a 404 for a lesson not in the
 * course.
 */
export function loadLesson(args: { params: LessonParams; request: Request }) {
  return load(args);
}

export type LessonView = Awaited<ReturnType<typeof loadLesson>>;

/**
 * Runs one posted intent on the lesson page: comments, bookmarks, notes,
 * progress and quizzes. Each intent checks its own capability.
 */
export function runLessonAction(args: {
  params: LessonParams;
  request: Request;
}) {
  return act(args);
}
