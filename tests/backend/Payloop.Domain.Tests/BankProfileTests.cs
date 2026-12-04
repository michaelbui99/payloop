using Payloop.Domain.Entities;

namespace Payloop.Domain.Tests;

public sealed class BankProfileTests
{
    [Fact] // AC-1: domain rules run under warnings-as-errors.
    public void Id_is_a_uuid_v7_generated_by_the_application()
    {
        var profile = new BankProfile();

        Assert.NotEqual(Guid.Empty, profile.Id);
        Assert.Equal(7, profile.Id.Version);
    }
}
