namespace TucumanInteligente.Api.Auth;

public static class AppRoles
{
    public const string Citizen = "Ciudadano";
    public const string Operator = "Operador";
    public const string Administrator = "Administrador";
    public const string Staff = Operator + "," + Administrator;
}
