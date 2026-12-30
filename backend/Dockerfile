FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore dependencies first for better Docker layer caching
COPY RailRush.Api.csproj ./
RUN dotnet restore RailRush.Api.csproj

# Copy the rest of the backend source and publish Release build
COPY . .
RUN dotnet publish RailRush.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "RailRush.Api.dll"]
