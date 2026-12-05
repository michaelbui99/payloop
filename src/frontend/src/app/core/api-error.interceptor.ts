import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/** Normalized API failure handed to components. */
export interface ApiError {
  status: number;
  message: string;
  body: unknown;
}

interface ProblemDetailsBody {
  title?: string;
  detail?: string;
}

function fallbackMessage(status: number): string {
  return status === 0
    ? 'The payloop API is unreachable.'
    : `The payloop API returned an error (${status}).`;
}

/** Turns ProblemDetails responses into one user-visible message (conventions: errors). */
export const apiErrorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(
          () =>
            ({
              status: 0,
              message: 'An unexpected error occurred.',
              body: null,
            }) satisfies ApiError,
        );
      }

      const body = error.error as ProblemDetailsBody | null;
      return throwError(
        () =>
          ({
            status: error.status,
            message: body?.detail ?? body?.title ?? fallbackMessage(error.status),
            body,
          }) satisfies ApiError,
      );
    }),
  );
