-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: telemedicine
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `doctor_id` int NOT NULL,
  `specialty` varchar(100) NOT NULL,
  `appointment_datetime` datetime NOT NULL,
  `status` enum('pending','confirmed','completed','canceled') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'pending',
  `visit_type` enum('onsite','video') NOT NULL,
  `hospital` varchar(160) DEFAULT NULL,
  `location` varchar(160) DEFAULT NULL,
  `phone_number` varchar(20) DEFAULT NULL,
  `symptoms` text,
  `insurance` enum('self','universal','social','private') NOT NULL,
  `policy_id` varchar(100) DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_appointment_user` (`user_id`),
  KEY `fk_appointment_doctor` (`doctor_id`),
  CONSTRAINT `fk_appointment_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_appointment_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` VALUES (8,6,4,'สูติ-นรีเวช','2025-09-10 10:00:00','confirmed','onsite','MediCare Women (หาดใหญ่)','สงขลา','0989565452','ไอเจ็บคอมากกๆๆ','self',NULL,NULL,'2025-09-14 12:53:47','2025-09-14 12:58:32'),(9,6,3,'ผิวหนัง','2025-09-19 09:00:00','pending','onsite','MediCare Skin (ขอนแก่น)','ขอนแก่น','09855415545','ต้องการยาเพิ่มจากเดิม','self',NULL,NULL,'2025-09-14 12:57:52','2025-09-14 14:15:09'),(10,7,3,'ผิวหนัง','2025-09-15 13:30:00','pending','video','MediCare Skin (ขอนแก่น)','ขอนแก่น','0985564546','มาตามนัดครับ','universal','123456878465',NULL,'2025-09-14 13:02:33','2025-09-14 13:57:57'),(11,6,5,'ศัลยกรรม','2025-09-20 09:00:00','pending','video','MediCare Surgery (พญาไท)','กรุงเทพฯ','098546452266','เจ็บหัวเข้ามากกๆๆๆๆๆ','self',NULL,NULL,'2025-09-14 13:08:06','2025-09-14 13:08:06'),(12,6,5,'ศัลยกรรม','2025-09-15 15:30:00','canceled','video','MediCare Surgery (พญาไท)','กรุงเทพฯ','09852462356','ต้องการพบแพทย์ด่วนๆๆๆๆ','self',NULL,NULL,'2025-09-14 13:08:35','2025-09-14 14:17:16');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctors`
--

DROP TABLE IF EXISTS `doctors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(20) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `specialty` varchar(100) NOT NULL,
  `rating` decimal(2,1) NOT NULL,
  `hospital` varchar(160) NOT NULL,
  `location` varchar(80) NOT NULL,
  `slots` json NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctors`
--

LOCK TABLES `doctors` WRITE;
/*!40000 ALTER TABLE `doctors` DISABLE KEYS */;
INSERT INTO `doctors` VALUES (1,'นพ.','กิตติศักดิ์','รัตนพงศ์','อายุรแพทย์',4.8,'MediCare Center (บางนา)','กรุงเทพฯ','[{\"date\": \"2025-09-15\", \"times\": [\"09:00\", \"14:00\"]}, {\"date\": \"2025-09-18\", \"times\": [\"10:30\"]}]','2025-09-13 18:33:02','2025-09-13 18:33:02'),(2,'พญ.','อภิญญา','ศรีบุญเรือง','กุมารเวช',4.7,'MediCare Children (เชียงใหม่)','เชียงใหม่','[{\"date\": \"2025-09-14\", \"times\": [\"10:00\"]}, {\"date\": \"2025-09-16\", \"times\": [\"11:30\", \"15:00\"]}]','2025-09-13 18:33:02','2025-09-13 18:33:02'),(3,'นพ.','ธนพล','วัฒนะชัย','ผิวหนัง',4.9,'MediCare Skin (ขอนแก่น)','ขอนแก่น','[{\"date\": \"2025-09-15\", \"times\": [\"13:30\"]}, {\"date\": \"2025-09-19\", \"times\": [\"09:00\"]}]','2025-09-13 18:33:02','2025-09-13 18:33:02'),(4,'พญ.','ศิริพร','อินทรสุข','สูติ-นรีเวช',4.6,'MediCare Women (หาดใหญ่)','สงขลา','[{\"date\": \"2025-09-14\", \"times\": [\"19:00\"]}, {\"date\": \"2025-09-17\", \"times\": [\"10:00\", \"14:00\"]}]','2025-09-13 18:33:02','2025-09-13 18:33:02'),(5,'นพ.','ปริญญา','ศักดิ์ศรี','ศัลยกรรม',4.7,'MediCare Surgery (พญาไท)','กรุงเทพฯ','[{\"date\": \"2025-09-15\", \"times\": [\"15:30\"]}, {\"date\": \"2025-09-20\", \"times\": [\"09:00\"]}]','2025-09-13 18:33:02','2025-09-13 18:33:02');
/*!40000 ALTER TABLE `doctors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `firstname` varchar(100) NOT NULL,
  `lastname` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `gender` enum('male','female','other') DEFAULT NULL,
  `age` int DEFAULT NULL,
  `birthday` date DEFAULT NULL,
  `address` text,
  `role` enum('patient','doctor','admin') DEFAULT 'patient',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (6,'pakonchai@gmail.com','$2b$10$V84ZDfActSTVfhfRdlaGGuXZfDTXW6bZsB3QmeGuIpnmGvT.BgzXG','ปกรณ์ชัย','เทสๆ2','0982717697','male',5,'2020-07-15','-','patient','2025-09-13 12:32:26','2025-09-13 12:32:26'),(7,'somchai@gmail.com','$2b$10$XBnIE7yf22Pfsy8V/SIhD.0zIxFNJ2vr/NX2ilR9zfthh1KGpXKAS','นายสมชาย','ใจดี','0985544645','male',25,'2000-06-13','','patient','2025-09-14 10:42:58','2025-09-14 10:42:58');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'telemedicine'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-09-14 21:35:30
