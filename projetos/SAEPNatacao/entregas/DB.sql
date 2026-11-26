-- SAEPNATACAO — BANCO DE DADOS (SCRIPT SQL PARA MYSQL WORKBENCH)
-- Execute este arquivo no MySQL Workbench para criar o schema e inserir dados de teste.
-- Se modificar a chave de cifra, altere também CHAVE em backend/app.js.

-- Guarda o estado atual das verificações para restaurá-lo ao final do script.
SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------------------------------
-- SAEPNATACAO — SCHEMA
-- Cria o banco se ainda não existir e seleciona-o para os comandos seguintes.
-- -----------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `SaepNatacao` DEFAULT CHARACTER SET utf8;
USE `SaepNatacao`;

-- -----------------------------------------------------------------------------
-- TABELA Responsavel
-- CPF é VARBINARY porque a aplicação grava o conteúdo criptografado com AES_ENCRYPT.
-- CPF_UNIQUE evita que o mesmo CPF cifrado seja cadastrado duas vezes.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `SaepNatacao`.`Responsavel` (
  `id_responsavel` INT NOT NULL auto_increment,
  `Responsavel` VARCHAR(100) NOT NULL,
  `CPF` varbinary(255) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `telefone` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`id_responsavel`),
  UNIQUE INDEX `CPF_UNIQUE` (`CPF` ASC) VISIBLE)
ENGINE = InnoDB;

-- -----------------------------------------------------------------------------
-- TABELA Filho
-- Cada filho aponta para um responsável por meio de id_responsavel (chave estrangeira).
-- O nível permitido é um dos três valores do ENUM.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `SaepNatacao`.`Filho` (
  `id_filho` INT NOT NULL auto_increment,
  `Nome` VARCHAR(100) NOT NULL,
  `dataNascimento` DATE NOT NULL,
  `nivelNatacao` ENUM('Iniciante', 'Intermediario', 'Avancado') NULL,
  `id_responsavel` INT NOT NULL,
  PRIMARY KEY (`id_filho`, `id_responsavel`),
  INDEX `fk_Filho_Responsavel1_idx` (`id_responsavel` ASC) VISIBLE,
  CONSTRAINT `fk_Filho_Responsavel1`
    FOREIGN KEY (`id_responsavel`)
    REFERENCES `SaepNatacao`.`Responsavel` (`id_responsavel`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;

-- -----------------------------------------------------------------------------
-- TABELA Agendamentos
-- Cada agendamento está ligado a um filho existente.
-- dataEhorario armazena data e hora em uma única coluna DATETIME.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `SaepNatacao`.`Agendamentos` (
  `id_agendamentos` INT NOT NULL auto_increment,
  `nomeProfessor` VARCHAR(100) NOT NULL,
  `dataEhorario` DATETIME NOT NULL,
  `id_filho` INT NOT NULL,
  PRIMARY KEY (`id_agendamentos`, `id_filho`),
  INDEX `fk_Agendamentos_Filho1_idx` (`id_filho` ASC) VISIBLE,
  CONSTRAINT `fk_Agendamentos_Filho1`
    FOREIGN KEY (`id_filho`)
    REFERENCES `SaepNatacao`.`Filho` (`id_filho`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION)
ENGINE = InnoDB;

-- -----------------------------------------------------------------------------
-- TABELA usuarios
-- A API usa login e SHA2(senha, 256) para conferir as credenciais.
-- Os dados abaixo são contas de demonstração e devem ser trocados fora do teste.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `SaepNatacao`.`usuarios` (
  `id` INT NOT NULL auto_increment,
  `nome` VARCHAR(100) NULL,
  `login` VARCHAR(50) NULL,
  `senha` VARCHAR(64) NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB;

-- Restaura as verificações e o modo SQL que estavam ativos antes de executar o script.
SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;

-- -----------------------------------------------------------------------------
-- DADOS INICIAIS PARA TESTE
-- Senha inicial das contas: 123. SHA2(..., 256) grava o hash hexadecimal.
-- Altere nomes, logins e senhas conforme a necessidade do seu ambiente.
-- -----------------------------------------------------------------------------
INSERT INTO `SaepNatacao`.`usuarios` (`nome`, `login`, `senha`) VALUES
('Administrador', 'admin', SHA2('123', 256)),
('Bruna Costa', 'bruna', SHA2('123', 256)),
('Diego Ramos', 'Diego', SHA2('123', 256));

-- Responsáveis de demonstração; os CPFs são gravados cifrados com a chave 'chave123'.
-- Essa chave deve ser igual à constante CHAVE existente em backend/app.js.
INSERT INTO `SaepNatacao`.`Responsavel` (`Responsavel`, `CPF`, `email`, `telefone`) VALUES
('Helena Souza', AES_ENCRYPT('111.222.333-44', 'chave123'), 'helena@email.com', '(48) 99999-0001'),
('Igor martins', AES_ENCRYPT('222.333.444-55', 'chave123'), 'igor@email.com', '(48) 99999-0002'),
('Joana Lima', AES_ENCRYPT('333.444.555-66', 'chave123'), 'joana@email.com', '(48) 99999-0003');

-- Filhos vinculados aos responsáveis de ID 1, 2 e 3, respectivamente.
INSERT INTO `SaepNatacao`.`Filho` (`nome`, `dataNascimento`, `nivelNatacao`, `id_responsavel`) VALUES
('Gedian', '2009-04-25', 'Iniciante', 1),
('Weslley', '2008-11-06', 'Avancado', 2),
('Kauã', '2009-08-18', 'Intermediario', 3);

-- Agendamentos de exemplo; cada id_filho referencia um registro da tabela Filho.
INSERT INTO `SaepNatacao`.`Agendamentos` (`nomeProfessor`, `dataEhorario`, `id_filho`) VALUES
('Lucas', '2026-11-18 09:30:00', 1),
('Peterson', '2026-11-18 10:00:00', 2),
('André', '2026-11-18 10:30:00', 3);

-- Consultas simples para conferir os registros inseridos.
SELECT * FROM responsavel;
SELECT * FROM usuarios;
SELECT * FROM Filho;
SELECT * FROM Agendamentos;
