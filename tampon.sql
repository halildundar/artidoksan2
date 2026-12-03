-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               11.4.13-MariaDB - MariaDB Server
-- Server OS:                    Win64
-- HeidiSQL Version:             12.20.0.7320
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for artidoksancert
CREATE DATABASE IF NOT EXISTS `artidoksancert` /*!40100 DEFAULT CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci */;
USE `artidoksancert`;

-- Dumping structure for table artidoksancert.tampon
CREATE TABLE IF NOT EXISTS `tampon` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` int(11) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) DEFAULT NULL,
  `tip` varchar(6540) DEFAULT NULL,
  `hiz` varchar(255) DEFAULT NULL,
  `kapasite` varchar(255) DEFAULT NULL,
  `cert_filepath` varchar(6540) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.tampon: ~53 rows (approximately)
INSERT INTO `tampon` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `hiz`, `kapasite`, `cert_filepath`) VALUES
	(1, 10, 'LF/KSA/A-C-00170/17', '23.11.2017', '-', 'MENEVİŞLER', 'MP5,MP6', '1.0m/s', '1700kg,2000kg', '/uploads/sertifikalar/Buffer-23112017---menevisler-(mp5-mp6).pdf'),
	(2, 7, 'LDsq08-0903-0089-21', '03.09.2021', '02.09.2026', 'ABT', 'EYL-1,EYL-2,EYL-3,EYL-10080,EYL-12580,EYL-14080,EYL-16580', '1.6m/s', '2250kg,2100kg,3000kg', '/uploads/sertifikalar/Buffer-03092021-02092026-abt-(eyl-1-eyl-2-eyl-3-eyl-10080-eyl-12580-eyl-14080-eyl-16580).pdf'),
	(3, 10, 'LF/KSA/A-C-00115/17', '29.03.2017', '-', 'ÖNERSAN', 'ONPT-01A,ONPT-01B', '1.0m/s', '2150kg', '/uploads/sertifikalar/Buffer-29032017---onersan-(onpt-01a-onpt-01b).pdf'),
	(4, 10, 'LF/KSA/A-C-00116/17', '29.03.2017', '-', 'ÖNERSAN', 'ONPT-02', '1.0m/s', '2150kg', '/uploads/sertifikalar/Buffer-29032017---onersan-(onpt-02).pdf'),
	(5, 10, 'LF/KSA/A-C-00117/17', '29.03.2017', '-', 'ÖNERSAN', 'ONPT-03', '1.0m/s', '3150kg', '/uploads/sertifikalar/Buffer-29032017---onersan-(onpt-03).pdf'),
	(6, 7, 'LDsq08-0906-0162-22', '06.09.2022', '05.09.2027', 'ELİTPRO', 'CORTREXHT-01,CORTREXHT-02,CORTREXHT-03,CORTREXHT-04,CORTREXHT-05', '2,5m/s', '2500kg', '/uploads/sertifikalar/Buffer-06092022-05092027-elitpro-(cortrexht-01-cortrexht-02-cortrexht-03-cortrexht-04-cortrexht-05).pdf'),
	(7, 7, 'LDsq08-0305-0007-20', '05.03.2020', '04.03.2025', 'BOZKA', 'BZ1,BZ2,BZ3,BZ4,BZ5', '1.0m/s', '3000kg', '/uploads/sertifikalar/Buffer-05032020-04032025-bozka-(bz1-bz2-bz3-bz4-bz5).pdf'),
	(8, 2, '2195-LD-2218101', '30.06.2022', '29.06.2027', 'LASTEK', 'LK-01', '1.0m/s', '1800kg', '/uploads/sertifikalar/Buffer-30062022-29062027-lastek-(lk-01).pdf'),
	(9, 5, 'LS-B-108/19', '20.03.2019', '19.03.2024', 'SELKAS', 'SLK-B-1', '1.0', '2500', '/uploads/sertifikalar/Buffer-20032019-19032024-selkas-(slk-b-1).pdf'),
	(10, 6, 'NL22-400-1002-060-13', '26.10.2022', '26.10.2027', 'YÜKSELİŞ ASANSÖR', 'YEHB-16', '1.6', '2500', '/uploads/sertifikalar/Buffer-26102022-26102027-yukselis asansor-(yehb-16).pdf'),
	(11, 6, 'NL23-400-1002-071-18', '15.12.2023', '15.12.2028', 'AKSÖZ MAKİNA', 'AKHT 01', '1.0', '2800', '/uploads/sertifikalar/Buffer-15122023-15122028-aksoz makina-(akht 01).pdf'),
	(12, 6, 'NL06-400-1002-071-03', '06.06.2022', '06.07.2027', 'AKSÖZ MAKİNA', 'AKHT 16,AKHT20', '-', '-', '/uploads/sertifikalar/Buffer-06062022-06072027-aksoz makina-(akht 16-akht20).pdf'),
	(13, 7, 'LDsq08-0812-0153-22', '12.08.2022', '11.08.2027', 'HKS HAS ASANSÖR', 'HPT 03', '-', '-', '/uploads/sertifikalar/Buffer-12082022-11082027-hks has asansor-(hpt 03).pdf'),
	(14, 7, 'LDsq08-08-04-0149-22', '04.08.2022', '03.08.2027', 'HKS HAS ASANSÖR', 'HHT 1.6T03,HHT 2.0T03', '-', '-', '/uploads/sertifikalar/Buffer-04082022-03082027-hks has asansor-(hht 1.6t03-hht 2.0t03).pdf'),
	(15, 7, 'LDsq08-1001-0038-20', '01.10.2020', '30.09.2025', 'METROPLAST', 'HT 16-102,HT 20-114,HT 25-114', '-', '-', '/uploads/sertifikalar/Buffer-01102020-30092025-metroplast-(ht 16-102-ht 20-114-ht 25-114).pdf'),
	(16, 7, 'LDsq08-0606-0204-23', '06.06.2023', '05.06.2028', 'METROPLAST', 'BF125,BF150,BF175,BF200', '-', '-', '/uploads/sertifikalar/Buffer-06062023-05062028-metroplast-(bf125-bf150-bf175-bf200).pdf'),
	(17, 2, '2195-LD-2029008', '16.10.2020', '15.10.2025', 'LAS&KA', 'LK-01,LK-02', '-', '-', '/uploads/sertifikalar/Buffer-16102020-15102025-las&ka-(lk-01-lk-02).pdf'),
	(18, 5, 'LS-B-109/19', '20.03.2019', '19.03.2024', 'SELKAS', 'SLK-B-2', '-', '-', '/uploads/sertifikalar/Buffer-20032019-19032024-selkas-(slk-b-2).pdf'),
	(19, 5, 'LS-B-110/19', '20.03.2019', '19.03.2024', 'SELKAS', 'SLK-B-3', '-', '-', '/uploads/sertifikalar/Buffer-20032019-19032024-selkas-(slk-b-3).pdf'),
	(20, 5, 'LS-B-117/19', '18.06.2019', '17.06.2024', 'SELKAS', 'SLK-B-4', '-', '-', '/uploads/sertifikalar/Buffer-18062019-17062024-selkas-(slk-b-4).pdf'),
	(21, 5, 'LS-B-108/19reV.01', '15.04.2024', '14.04.2029', 'SELKAS', 'SLK-B-1', '-', '-', '/uploads/sertifikalar/Buffer-15042024-14042029-selkas-(slk-b-1).pdf'),
	(22, 7, 'LDsq08-0420-0127-22', '20.04.2022', '19.04.2027', 'ÖZBEŞLER', 'ÖBM HT1,ÖBM HT2', '-', '-', '/uploads/sertifikalar/Buffer-20042022-19042027-ozbesler-(obm ht1-obm ht2).pdf'),
	(23, 7, 'LDsq08-0706-0081-21', '06.07.2021', '05.07.2026', 'ENDER PLASTİK', 'KT-01,KT-02', '-', '-', '/uploads/sertifikalar/Buffer-06072021-05072026-ender plastik-(kt-01-kt-02).pdf'),
	(24, 7, 'LDsq08-03-8-0061-21', '08.03.2021', '07.03.2026', 'ELİTPRO', 'ELİTPROHT-01,ELİTPROHT-02,ELİTPROHT-03,ELİTPROHT-04,ELİTPROHT-05,ELİTPROHT-06,ELİTPROHT-07', '-', '-', '/uploads/sertifikalar/Buffer-08032021-07032026-elitpro-(elitproht-01-elitproht-02-elitproht-03-elitproht-04-elitproht-05-elitproht-06-elitproht-07).pdf'),
	(25, 10, 'LF/KSA/A-C-0135/17', '20.04.2017', '-', 'MENEVİŞLER', 'MP1,MP2', '1.0', '1700', '/uploads/sertifikalar/Buffer-20042017---menevisler-(mp1-mp2).pdf'),
	(26, 10, 'LF/KSA/-A-C0150/17', '10.10.2017', '-', 'ZORLU', 'ZHT-51-1.6', '1.6', '2000', '/uploads/sertifikalar/Buffer-10102017---zorlu-(zht-51-1.6).pdf'),
	(27, 7, 'LDsq08-0617-0140-22', '17.06.2022', '16.06.2027', 'ELKO', 'EHT-5', '1.6', '2000', '/uploads/sertifikalar/Buffer-17062022-16062027-elko-(eht-5).pdf'),
	(28, 7, 'LDsq08-0105-0049-21', '04.03.2022', '04.01.2026', 'ELKO', 'EHT-1,EHT-2,EHT-3,EHT-4', '1.0', '2000', '/uploads/sertifikalar/Buffer-04032022-04012026-elko-(eht-1-eht-2-eht-3-eht-4).pdf'),
	(29, 9, '4420817053406', '-', '-', 'ACLA', '300403L1,300403L3,300403L4,300403L5,300403L6', '-', '-', '/uploads/sertifikalar/Buffer-----acla-(300403l1-300403l3-300403l4-300403l5-300403l6).pdf'),
	(31, 12, 'I-61-24068/18/ZZ', '28.05.2018', '-', 'ERKAN', 'EL HT', '-', '-', '/uploads/sertifikalar/Buffer-28052018---erkan-(el ht).pdf'),
	(32, 7, 'LDsq08-1226-0236-23', '27.05.2025', '26.05.2026', 'KARAKUŞ PLASTİK', 'KT 03', '-', '-', '/uploads/sertifikalar/Buffer-27052025-26052026-karakus plastik-(kt 03).pdf'),
	(33, 7, 'LDsq08-0602-0294-25', '12.06.2025', '11.06.2030', 'SELKAS', 'SLK B10', '-', '-', '/uploads/sertifikalar/Buffer-12062025-11062030-selkas-(slk b10).pdf'),
	(34, 7, 'LDsq08-0125-0053-21', '25.01.2021', '24.01.2026', 'AH-MET', 'AHZPT', '-', '-', '/uploads/sertifikalar/Buffer-25012021-24012026-ah-met-(ahzpt).pdf'),
	(35, 12, 'I-61-23035/17/ZZ', '14.08.2017', '-', 'H.K.S HAS ASANSÖR', 'HHT 1.6-01, HHT 1.6-02,HHT 1.6-03, HHT 2.0-01, HHT 2.0-02, HHT 2.0-03', '-', '-', '/uploads/sertifikalar/Buffer-14082017---h.k.s has asansor-(hht 1.6-01- hht 1.6-02hht 1.6-03- hht 2.0-01- hht 2.0-02- hht 2.0-03).pdf'),
	(36, 7, 'LDsq08-0727-0212-23', '27.07.2023', '26.07.2028', 'ERKAN', 'EL-HT1-01, EL-HT1-02', '-', '-', '/uploads/sertifikalar/Buffer-27072023-26072028-erkan-(el-ht1-01- el-ht1-02).pdf'),
	(37, 7, 'LDsq09-0514--0541-25', '15.05.2025', '14.05.2026', 'LİMAS', 'LPT,LPT 150,LPT 200', '-', '-', '/uploads/sertifikalar/Buffer-15052025-14052026-limas-(lpt).pdf'),
	(38, 10, 'QA-C-1599/25', '12/12/2025', '12/12/2026', 'SHIJIAZHUANG TONG’AN', 'ANNEX I', '3', '3000', '/uploads/sertifikalar/Buffer-12122025-12122026-shijiazhuang tong’an-(annex i).pdf'),
	(39, 10, 'LF/KSA/A-C-0087/16', '14/10/2016', '14/10/2036', 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', 'YHB/210', '1,75', '3500', '/uploads/sertifikalar/Buffer-14102016-14102036-shijiazhuang tong\'an machinery co., ltd.-(yhb/210).pdf'),
	(40, 10, 'LF/KSA/A-C-0281/22', '16/03/2022', '16/03/2032', 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', 'YHB/175', '1,6', '3500', '/uploads/sertifikalar/Buffer-16032022-16032032-shijiazhuang tong\'an machinery co., ltd.-(yhb/175).pdf'),
	(41, 10, 'LF/KSA/A-C-0086/16', '14/10/2016', '14/10/2036', 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', 'YHB/160', '1,5', '3500', '/uploads/sertifikalar/Buffer-14102016-14102036-shijiazhuang tong\'an machinery co., ltd.-(yhb/160).pdf'),
	(42, 10, 'LF/KSA/A-C-0085/16', '14/10/2016', '14/10/2036', 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', 'YHB/70', '1', '3500', '/uploads/sertifikalar/Buffer-14102016-14102036-shijiazhuang tong\'an machinery co., ltd.-(yhb/70).pdf'),
	(43, 10, 'LF/KSA/A-C-0089/16', '14/10/2016', '14/10/2036', 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', 'YHA/425', '2,5', '3500', '/uploads/sertifikalar/Buffer-14102016-14102036-shijiazhuang tong\'an machinery co., ltd.-(yha/425).pdf'),
	(44, 10, 'LF/KSA/A-C-0088/16', '14/10/2016', '14/10/2036', 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', 'YHA/275', '2,0', '3500', '/uploads/sertifikalar/Buffer-14102016-14102036-shijiazhuang tong\'an machinery co., ltd.-(yha/275).pdf'),
	(45, 10, 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', '06/04/2017', '06/04/2027', 'SHIJIAZHUANG TONG\'AN MACHINERY CO., LTD.', 'YH/80', '1', '4250', '/uploads/sertifikalar/Buffer-06042017-06042027-shijiazhuang tong\'an machinery co., ltd.-(yh/80).pdf'),
	(46, 28, '10.03.5284', '26/12/2024', '25/12/2034', 'Hangzhou Huning Elevator Parts Co., Ltd.', 'HYF425G0', '2,5', '3500', '/uploads/sertifikalar/Buffer-26122024-25122034-hangzhou huning elevator parts co., ltd.-(hyf425g0).pdf'),
	(47, 28, '10.03.5280', '26/12/2024', '25/12/2034', 'Hangzhou Huning Elevator Parts Co., Ltd', 'HYF275G0', '2,3', '3500', '/uploads/sertifikalar/Buffer-26122024-25122034-hangzhou huning elevator parts co., ltd-(hyf275g0).pdf'),
	(48, 28, '10.03.5278', '26/12/2024', '25/12/2034', 'Hangzhou Huning Elevator Parts Co., Ltd', 'HYF210G0', '2,88', '3500', '/uploads/sertifikalar/Buffer-26122024-25122034-hangzhou huning elevator parts co., ltd-(hyf210g0).pdf'),
	(49, 28, '10.03.5276', '26/12/2024', '25/12/2034', 'Hangzhou Huning Elevator Parts Co., Ltd', 'HYF175G0', '1,84', '3500', '/uploads/sertifikalar/Buffer-26122024-25122034-hangzhou huning elevator parts co., ltd-(hyf175g0).pdf'),
	(50, 28, '10.03.5272', '26/12/2024', '25/12/2034', 'Hangzhou Huning Elevator Parts Co., Ltd', 'HYF80G0', '1,15', '3500', '/uploads/sertifikalar/Buffer-26122024-25122034-hangzhou huning elevator parts co., ltd-(hyf80g0).pdf'),
	(51, 28, '10.03.5270', '26/12/2024', '25/12/2034', 'Hangzhou Huning Elevator Parts Co., Ltd', 'HYF70G0', '1,15', '3500', '/uploads/sertifikalar/Buffer-26122024-25122034-hangzhou huning elevator parts co., ltd-(hyf70g0).pdf'),
	(52, 10, 'LF/KSA/A-C-0140/17', '12/06/2017', '12/06/2027', 'SHANGHAI GREEN SHIELD ELEVATOR COMPONENTS CO., LTD.', 'LD-CE-01(HC-A-L01)', '1', '1600', '/uploads/sertifikalar/Buffer-12062017-12062027-shanghai green shield elevator components co., ltd.-(ld-ce-01(hc-a-l01)).pdf'),
	(54, 10, 'LF/KSA/A-C-0142G/23', '30/06/2023', '30/06/2028', 'SHANGHAI GREEN SHIELD ELEVATOR COMPONENTS CO., LTD.', 'LD-CE-03', '1', '2500', '/uploads/sertifikalar/Buffer-30062023-30062028-shanghai green shield elevator components co., ltd.-(ld-ce-03).pdf'),
	(55, 10, 'LF/KSA/A-C-0143/17', '12/06/2017', '12/06/2027', 'SHANGHAI GREEN SHIELD ELEVATOR COMPONENTS CO., LTD.', 'LD-CE-04', '1', '5000', '/uploads/sertifikalar/Buffer-12062017-12062027-shanghai green shield elevator components co., ltd.-(ld-ce-04).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
