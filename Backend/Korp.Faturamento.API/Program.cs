using Microsoft.EntityFrameworkCore;
using Korp.Faturamento.API.Data;

var builder = WebApplication.CreateBuilder(args);

// --- 1. Database Configuration ---
// Make sure "DefaultConnection" is defined in appsettings.json
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<BillingDbContext>(options =>
    options.UseSqlServer(connectionString));

// --- 2. API Documentation & CORS Services ---
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Professional CORS Policy: Targeted to your Angular Dev Server (Port 4200)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularDevPolicy",
        policy => policy.WithOrigins("http://localhost:4200")
                       .AllowAnyMethod()
                       .AllowAnyHeader());
});

var app = builder.Build();

// --- 3. HTTP Request Pipeline ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Korp Faturamento API v1");
        c.RoutePrefix = string.Empty;
    });
}
else
{
    // Mandatory for production security
    app.UseHttpsRedirection();
}

// --- 4. Middleware Execution Order ---
// CORS must be called before MapControllers
app.UseCors("AngularDevPolicy");
app.UseAuthorization();

app.MapControllers();

app.Run();