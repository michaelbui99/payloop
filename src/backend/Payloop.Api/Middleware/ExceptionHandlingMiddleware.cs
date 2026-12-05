using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Payloop.Application.Exceptions;

namespace Payloop.Api.Middleware;

/// <summary>Maps service exceptions to RFC 9457 <c>ProblemDetails</c> (FR-1).</summary>
public sealed class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (ValidationException exception)
        {
            var errors = exception.Errors
                .GroupBy(failure => failure.PropertyName)
                .ToDictionary(group => group.Key, group => group.Select(failure => failure.ErrorMessage).ToArray());
            await WriteAsync(
                context,
                StatusCodes.Status400BadRequest,
                new ValidationProblemDetails(errors) { Title = "Validation failed." });
        }
        catch (NotFoundException exception)
        {
            await WriteAsync(
                context,
                StatusCodes.Status404NotFound,
                new ProblemDetails { Title = "Not found.", Detail = exception.Message });
        }
        catch (ConflictException exception)
        {
            await WriteAsync(
                context,
                StatusCodes.Status409Conflict,
                new ProblemDetails { Title = "Conflict.", Detail = exception.Message });
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            // The client went away; there is nobody to write a response to.
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "Unhandled exception");
            await WriteAsync(
                context,
                StatusCodes.Status500InternalServerError,
                new ProblemDetails { Title = "An unexpected error occurred." });
        }
    }

    private static async Task WriteAsync<TProblem>(HttpContext context, int statusCode, TProblem problem)
        where TProblem : ProblemDetails
    {
        if (context.Response.HasStarted)
        {
            return;
        }

        problem.Status = statusCode;
        context.Response.Clear();
        context.Response.StatusCode = statusCode;
        await context.Response.WriteAsJsonAsync(
            problem,
            options: null,
            contentType: "application/problem+json",
            cancellationToken: context.RequestAborted);
    }
}
