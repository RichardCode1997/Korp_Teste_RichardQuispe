using Microsoft.EntityFrameworkCore;
using Korp.Estoque.API.Data;

var builder = WebApplication.CreateBuilder(args);

// --- 1. Database Configuration ---
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<InventoryDbContext>(options =>
    options.UseSqlServer(connectionString));

// --- 2. API Documentation & CORS Services ---
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Professional CORS Policy: Only allows your specific Angular dev server
builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularDevPolicy",
        policy => policy.WithOrigins("http://localhost:4200") // Secure: Only trust your frontend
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
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "Korp Estoque API v1");
            c.RoutePrefix = string.Empty;
        });

        // Practice: In local development, we can be more flexible with HTTPS
        // app.UseHttpsRedirection(); // Uncomment only if using signed SSL certificates
    }
    else
    {
        // In production, HTTPS is MANDATORY for security.
        app.UseHttpsRedirection();
    }

// Middleware order is CRITICAL for security
app.UseCors("AngularDevPolicy"); // Apply the specific policy by name
app.UseAuthorization();

app.MapControllers();

app.Run();