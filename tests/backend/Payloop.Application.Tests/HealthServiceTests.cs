using NSubstitute;
using Payloop.Application.Health;

namespace Payloop.Application.Tests;

public sealed class HealthServiceTests
{
    private readonly IHealthRepository _repository = Substitute.For<IHealthRepository>();
    private readonly HealthService _service;

    public HealthServiceTests() => _service = new HealthService(_repository);

    [Fact] // AC-8: the service reports what the probe found.
    public async Task Reports_database_available()
    {
        _repository.DatabaseAvailableAsync(Arg.Any<CancellationToken>()).Returns(true);

        var status = await _service.GetHealthAsync(TestContext.Current.CancellationToken);

        Assert.True(status.DatabaseAvailable);
    }

    [Fact] // AC-8: an unreachable database is reported, not thrown.
    public async Task Reports_database_unavailable()
    {
        _repository.DatabaseAvailableAsync(Arg.Any<CancellationToken>()).Returns(false);

        var status = await _service.GetHealthAsync(TestContext.Current.CancellationToken);

        Assert.False(status.DatabaseAvailable);
    }
}
