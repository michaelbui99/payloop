using System.Net;
using System.Text.Json;
using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Payloop.Api.Middleware;
using Payloop.Application.Exceptions;

namespace Payloop.Integration.Tests;

/// <summary>FR-1: the middleware maps service exceptions to ProblemDetails.</summary>
public sealed class ExceptionMiddlewareTests
{
    [Fact]
    public async Task Validation_exception_maps_to_400_with_errors()
    {
        var response = await SendAsync(_ => throw new ValidationException(
            [new ValidationFailure("name", "Name is required.")]));

        Assert.Equal(HttpStatusCode.BadRequest, response.Status);
        Assert.Equal("application/problem+json", response.ContentType);
        Assert.Equal("Validation failed.", response.Body.GetProperty("title").GetString());
        Assert.Equal(400, response.Body.GetProperty("status").GetInt32());
        Assert.Equal("Name is required.", response.Body.GetProperty("errors").GetProperty("name")[0].GetString());
    }

    [Fact]
    public async Task NotFound_exception_maps_to_404()
    {
        var response = await SendAsync(_ => throw new NotFoundException("Bank profile not found."));

        Assert.Equal(HttpStatusCode.NotFound, response.Status);
        Assert.Equal(404, response.Body.GetProperty("status").GetInt32());
        Assert.Equal("Bank profile not found.", response.Body.GetProperty("detail").GetString());
    }

    [Fact]
    public async Task Conflict_exception_maps_to_409()
    {
        var response = await SendAsync(_ => throw new ConflictException("Bank profile exists."));

        Assert.Equal(HttpStatusCode.Conflict, response.Status);
        Assert.Equal(409, response.Body.GetProperty("status").GetInt32());
    }

    [Fact]
    public async Task Unknown_exception_maps_to_500_without_detail()
    {
        var response = await SendAsync(_ => throw new InvalidOperationException("secret internals"));

        Assert.Equal(HttpStatusCode.InternalServerError, response.Status);
        Assert.Equal(500, response.Body.GetProperty("status").GetInt32());
        Assert.True(
            !response.Body.TryGetProperty("detail", out var detail) || detail.ValueKind == JsonValueKind.Null);
    }

    [Fact] // NFR-5: a client disconnect is not logged as an error or mapped to a response.
    public async Task Request_cancellation_is_not_mapped_to_a_response()
    {
        using var cancellation = new CancellationTokenSource();
        await cancellation.CancelAsync();

        await using var body = new MemoryStream();
        var context = new DefaultHttpContext();
        context.RequestAborted = cancellation.Token;
        context.Response.Body = body;

        var middleware = new ExceptionHandlingMiddleware(
            _ => throw new OperationCanceledException(cancellation.Token),
            NullLogger<ExceptionHandlingMiddleware>.Instance);

        await middleware.InvokeAsync(context);

        Assert.Equal(StatusCodes.Status200OK, context.Response.StatusCode);
        Assert.Equal(0, body.Length);
    }

    private static async Task<(HttpStatusCode Status, string ContentType, JsonElement Body)> SendAsync(RequestDelegate action)
    {
        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseTestServer();
        builder.Logging.ClearProviders();

        await using var app = builder.Build();
        app.UseMiddleware<ExceptionHandlingMiddleware>();
        app.Run(action);
        await app.StartAsync();

        using var client = app.GetTestClient();
        using var response = await client.GetAsync(new Uri("http://localhost/test"));
        var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync()).RootElement.Clone();

        return (response.StatusCode, response.Content.Headers.ContentType?.MediaType ?? string.Empty, body);
    }
}
