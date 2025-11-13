CREATE DATABASE dions;
USE dions;

CREATE TABLE empresa (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cnpj VARCHAR(18) NOT NULL,
    nome_fantasia VARCHAR(50) NOT NULL,
    cep VARCHAR(9) NOT NULL,
    plano ENUM('basico', 'premium', 'empresa') NOT NULL,
    status_cadastro ENUM('ativo', 'inativo', 'bloqueado') NOT NULL
);

CREATE TABLE usuario (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(50) NOT NULL,
    senha VARCHAR(50) NOT NULL,
    nome VARCHAR(100) NOT NULL,
    id_empresa INT,
    key_senha INT NOT NULL,
    data_criacao DATE NOT NULL,
    status_cadastro ENUM('ativo', 'inativo', 'bloqueado') NOT NULL,
    FOREIGN KEY (id_empresa) REFERENCES empresa(id)
);