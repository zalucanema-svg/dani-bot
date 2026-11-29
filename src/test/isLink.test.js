import { strictEqual } from "node:assert";
import { describe, it } from "node:test";
import { isLink } from "../middlewares/index.js";

describe("Middleware isLink", () => {
  const testCases = [
    {
      input: "site con espacios.com",
      expected: true,
      description: "Dominio con espacios",
    },
    {
      input: "site-legal.com",
      expected: true,
      description: "Dominio con guion",
    },
    {
      input: "site.com.br",
      expected: true,
      description: "Dominio con varias extensiones",
    },
    {
      input: "www.google.com",
      expected: true,
      description: "Dominio con www",
    },
    {
      input: "ab.xyz",
      expected: true,
      description: "Dominio corto válido",
    },
    {
      input: "site123.com",
      expected: true,
      description: "Dominio que termina con número",
    },
    {
      input: "youtube.com",
      expected: true,
      description: "Dominio popular",
    },
    {
      input: "123site.com",
      expected: true,
      description: "Dominio que empieza con número",
    },
    {
      input: "https://elfopg.net?id=462167794&currency=BRL&type=2",
      expected: true,
      description: "Dominio que estaba pasando antes",
    },
    {
      input: "google.com",
      expected: true,
      description: "Dominio simple",
    },
    {
      input: "texto.sin",
      expected: true,
      description: "Extensión muy corta",
    },
    {
      input: "200.155.65.12",
      expected: true,
      description: "Dirección IP",
    },
    {
      input: "github.com",
      expected: true,
      description: "Otro dominio popular",
    },
    {
      input: "archivo.txt",
      expected: false,
      description: "Permitir archivo local",
    },
    {
      input: "documento.pdf",
      expected: false,
      description: "Permitir archivo PDF",
    },
    {
      input: "   ",
      expected: false,
      description: "Permitir solo espacios",
    },
    {
      input: "12345",
      expected: false,
      description: "Permitir solo números",
    },
    {
      input: ".com",
      expected: false,
      description: "Permitir empezar con punto",
    },
    {
      input: "a.b",
      expected: false,
      description: "Permitir dominio muy corto",
    },
    {
      input: "email@domain",
      expected: false,
      description: "Permitir correo electrónico sin extensión",
    },
    {
      input: "123",
      expected: false,
      description: "Permitir números pequeños",
    },
    {
      input: "versión 1.0.5",
      expected: false,
      description: "Permitir número de versión",
    },
    {
      input: "site..com",
      expected: false,
      description: "Permitir puntos consecutivos",
    },
    {
      input: "",
      expected: false,
      description: "Permitir cadena vacía",
    },
    {
      input: "site.",
      expected: false,
      description: "Permitir terminar con punto",
    },
    {
      input: "site...com",
      expected: false,
      description: "Permitir tres puntos consecutivos",
    },
    {
      input: "subdomain.example.org",
      expected: true,
      description: "Subdominio",
    },
    {
      input: "Accede a google.com para buscar",
      expected: true,
      description: "Texto con URL en medio",
    },
    {
      input: "https://github.com/user/repo",
      expected: true,
      description: "Texto con URL completa",
    },
    {
      input: "Link: https://github.com/user/repo",
      expected: true,
      description: "Texto con URL completa",
    },
    {
      input: "Visita www.example.com hoy",
      expected: true,
      description: "Texto con www",
    },
    {
      input: "solo texto",
      expected: false,
      description: "Texto normal sin dominio",
    },
    {
      input: "http://example.com",
      expected: true,
      description: "URL completa con http",
    },
    {
      input: "https://google.com",
      expected: true,
      description: "URL completa con https",
    },
    {
      input: "facebook.com/profile",
      expected: true,
      description: "URL con ruta",
    },
    {
      input: "site.com.br/pagina?param=valor",
      expected: true,
      description: "URL con parámetros de consulta",
    },
    {
      input: "  google.com  ",
      expected: true,
      description: "URL con espacios en los bordes",
    },
    {
      input: "GOOGLE.COM",
      expected: true,
      description: "URL en mayúscula",
    },
    {
      input: "https://auxiliomoradia@aux6.ru/ym/?consultar",
      expected: true,
      description: "URL con carácter especial",
    },
  ];

  testCases.forEach(({ input, expected, description }) => {
    it(description, () => {
      const result = isLink(input);
      strictEqual(
        result,
        expected,
        `Para la entrada "${input}", se esperaba ${expected} pero se obtuvo ${result}`
      );
    });
  });
});
