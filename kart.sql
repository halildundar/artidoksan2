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

-- Dumping structure for table artidoksancert.kontrol-kart
CREATE TABLE IF NOT EXISTS `kontrol-kart` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` int(11) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) NOT NULL,
  `tip` varchar(6540) NOT NULL,
  `cert_filepath` varchar(6540) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.kontrol-kart: ~41 rows (approximately)
INSERT INTO `kontrol-kart` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `cert_filepath`) VALUES
	(4, 7, 'NL19-400-1002-048-19', '05.03.2020', '18.07.2024', 'ARKEL', 'ARCUBE', '/uploads/sertifikalar/MAIN BOARD-05032020-18072024-arkel-(arcube).pdf'),
	(5, 12, 'I-61-22890/17/ZZ', '07.08.2017', '-', 'EMS', 'HIZTEC', '/uploads/sertifikalar/MAIN BOARD-07082017---ems-(hiztec).pdf'),
	(6, 6, 'NL13-400-1002-048-11', '19.04.2021', '19.04.2026', 'ARKEL', 'ARCODE', '/uploads/sertifikalar/Maiin Board-19042021-19042026-arkel-(arcode).pdf'),
	(7, 6, ' NL18-400-1002-244-01', '23.03.2023', '23.03.2028', 'HEDEFSAN', 'HD-BE', '/uploads/sertifikalar/Maiin Board-23032023-23032028-hedefsan-(hd-be).pdf'),
	(8, 7, 'LDsq08-0307-0279-25', '07.03.2025', '06.03.2030', 'KONEL', 'REVO-PRO,REVO-LC', '/uploads/sertifikalar/MAIN BOARD-05032020-04032025-konel-(revo-pro-revo-lc).pdf'),
	(9, 5, 'LS-B-112/19', '15.04.2019', '14.04.2024', 'WİSEROL', 'WİSEMONT', '/uploads/sertifikalar/Maiin Board-15042019-14042024-wiserol-(wisemont).pdf'),
	(10, 6, 'NL18-400-1002-301-01', '24.08.2018', '24.08.2023', 'WİSEROL', 'MT70-MCB-A', '/uploads/sertifikalar/Maiin Board-24082018-24082023-wiserol-(mt70-mcb-a).pdf'),
	(11, 6, 'NL12-400-1002-064-07', '24.11.2022', '24.11.2027', 'MİKROLİFT', 'ML65X', '/uploads/sertifikalar/Maiin Board-24112022-24112027-mikrolift-(ml65x).pdf'),
	(12, 6, 'NL16-400-1002-064-09', '10.02.2021', '10.02.2026', 'MİKROLİFT', 'ML40P', '/uploads/sertifikalar/Maiin Board-10022021-10022026-mikrolift-(ml40p).pdf'),
	(13, 7, 'LDsq08-0909-0163-22', '09.09.2022', '08.09.2027', 'HIZTEC', 'HIZTEC EAGLE', '/uploads/sertifikalar/Maiin Board-09092022-08092027-hiztec-(hiztec eagle).pdf'),
	(14, 6, 'NL17-400-1002-039-16', '19.08.2022', '19.08.2027', 'MİK-EL', 'CP U-STO,CP SX ULTRA', '/uploads/sertifikalar/Maiin Board-19082022-19082027-mik-el-(cp u-sto-cp sx ultra).pdf'),
	(15, 6, 'NL15-400-1002-039-15', '19.08.2022', '16.10.2025', 'MİK-EL', 'MD-STO', '/uploads/sertifikalar/Maiin Board-19082022-16102025-mik-el-(md-sto).pdf'),
	(16, 6, 'NL19-400-1002-039-18', '28.01.202', '29.08.2024', 'MİK-EL', 'U-STO', '/uploads/sertifikalar/Maiin Board-2801202-29082024-mik-el-(u-sto).pdf'),
	(17, 6, 'NL21-400-1002-045-19', '08.04.2021', '08.04.2026', 'AYBEY', 'AE-SMART', '/uploads/sertifikalar/MAIN BOARD-08042021-08042026-aybey-(ae-smart).pdf'),
	(18, 6, 'NL17-400-1002-045-15', '08.09.2022', '08.09.2027', 'AYBEY', 'ALC', '/uploads/sertifikalar/MAIN BOARD-08092022-08092027-aybey-(alc).pdf'),
	(19, 6, 'NL22-400-1002-417-1', '01.02.2022', '19.03.2024', 'INTERLIFT', 'INTRO', '/uploads/sertifikalar/Maiin Board-01022022-19032024-interlift-(intro).pdf'),
	(20, 6, 'NL19-400-1002-045-17', '19.03.2019', '19.03.2024', 'AYBEY', 'AE-MAESTRO', '/uploads/sertifikalar/Maiin Board-19032019-19032024-aybey-(ae-maestro).pdf'),
	(21, 6, 'NL19-400-1002-045-17.REV3', '18.01.2024', '18.01.2029', 'AYBEY', 'AE-MAESTRO', '/uploads/sertifikalar/MAIN BOARD-18012024-18012029-aybey-(ae-maestro).pdf'),
	(22, 6, 'NL17-400-1002-045-15REV2', '08.09.2022', '08.09.2027', 'AYBEY', 'ALC', '/uploads/sertifikalar/Maiin Board-08092022-08092027-aybey-(alc).pdf'),
	(23, 7, 'LDsq08-0607-0133-22', '07.06.2022', '06.06.2027', 'ACROBAT', 'BS 300', '/uploads/sertifikalar/Maiin Board-07062022-06062027-acrobat-(bs 300).pdf'),
	(24, 7, 'LDsq08-0326-0064-21', '26.03.2021', '25.03.2026', 'ASELRON', 'ASLR-35', '/uploads/sertifikalar/Maiin Board-26032021-25032026-aselron-(aslr-35).pdf'),
	(25, 7, 'LDsq08-0305-0060-21', '05.03.2021', '04.03.2026', 'ASRONİK', 'birINCI', '/uploads/sertifikalar/Maiin Board-05032021-04032026-asronik-(birinci).pdf'),
	(26, 6, 'NL23-400-1002-470-01', '13.01.2023', '08.01.2026', 'AÇAR ASANSÖR', 'SHEILD POWER', '/uploads/sertifikalar/MAIN BOARD-13012023-08012026-acar asansor-(sheild power).pdf'),
	(27, 12, 'I-61-22890/17/ZZ/1', '07.08.2017', '07.08.2022', 'EMS HIZTEC', 'HIZTEC', '/uploads/sertifikalar/Maiin Board-07082017-07082022-ems hiztec-(hiztec).pdf'),
	(28, 7, 'LDsq08-1211-0048-20', '11.11.2020', '10.11.2025', 'HEYTECH', 'HT-81', '/uploads/sertifikalar/Maiin Board-11112020-10112025-heytech-(ht-81).pdf'),
	(29, 7, 'LDsq08-0819-0157-22', '19.08.2022', '18.08.2027', 'MAXWELL', 'MASTER', '/uploads/sertifikalar/Maiin Board-19082022-18082027-maxwell-(master).pdf'),
	(30, 6, 'NL21-400-1002-064-15', '08.01.2021', '08.01.2026', 'MİKROLİFT', 'MLCOMBO-X', '/uploads/sertifikalar/MAIN BOARD-08012021-08012026-mikrolift-(mlcombo-x).pdf'),
	(31, 7, 'LDsq08-0702-0078-21', '02.07.2021', '01.07.2026', 'MB ACROLIFT', 'ACROD', '/uploads/sertifikalar/Maiin Board-02072021-01072026-mb acrolift-(acrod).pdf'),
	(32, 7, 'LDsq08-1117-0226-23', '17.10.2023', '16.10.2028', 'EDESSA ASANSÖR', 'EDESSA', '/uploads/sertifikalar/Maiin Board-17102023-16102028-edessa asansor-(edessa).pdf'),
	(33, 6, 'NL17-400-1002-119-12', '16.05.2022', '16.05.2027', 'MİKOSİS', 'G1-G3', '/uploads/sertifikalar/Maiin Board-16052022-16052027-mikosis-(g1-g3).pdf'),
	(34, 6, 'NL24-400-1002-555-01', '26.06.2024', '26.06.2029', 'KIRSAN ASANSÖR', 'KRS DRIVER', '/uploads/sertifikalar/Maiin Board-26062024-26062029-kirsan asansor-(krs driver).pdf'),
	(35, 6, 'NL17-400-1002-045', '19.03.2024', '19.03.2029', 'ARTEMİSLIFT', 'ART-3 VER1x,ART-3 SCM-A VER3x,ART-3 SCM-B VER3x,ART-3 INS4x', '/uploads/sertifikalar/Maiin Board-19032024-19032029-aretmislift-(art-3 ver1x-art-3 scm-a ver3x-art-3 scm-b ver3x-art-3 ins4x).pdf'),
	(36, 6, 'NL17-400-1002-045', '19.03.2024', '19.03.2029', 'ARTEMİSLIFT', 'ART-1', '/uploads/sertifikalar/MAIN BOARD-19032024-19032029-artemislift-(art-1).pdf'),
	(37, 7, 'LDsq08-0622-0143-22', '22.06.2022', '21.06.2027', 'RAMON', 'RAMON', '/uploads/sertifikalar/Maiin Board-22062022-21062027-ramon-(ramon).pdf'),
	(38, 7, 'LDsqV03-0517-0122-23', '17.05.2023', '16.05.2026', 'BT ELEVATOR', 'BT DRIVE', '/uploads/sertifikalar/Maiin Board-17052023-16052026-bt elevator-(bt drive).pdf'),
	(39, 6, 'NL22-400-1002-415-01', '20.06.2024', '20.06.2029', 'BENNA', 'BENNA', '/uploads/sertifikalar/Maiin Board-20062024-20062029-benna-(benna).pdf'),
	(40, 7, 'LDsqV03-0704-0092-22', '04.07.2022', '03.07.2025', 'HEAVER', 'HEAVER MR PANO, HEAVER MRL PANO, HEAVER ASFİR SERİSİ MR PANO, HEAVER SAFİR SERİSİ MRL PANO', '/uploads/sertifikalar/Maiin Board-04072022-03072025-heaver-(heaver mr pano- heaver mrl pano- heaver asfir serisi mr pano- heaver safir serisi mrl pano).pdf'),
	(41, 10, 'LF/KSA/A-C-0169/17', '28.06.2017', '-', 'BEGEÇ', 'APX19', '/uploads/sertifikalar/Maiin Board-28062017---begec-(apx19).pdf'),
	(42, 28, 'SCMB.0145', '09.05.2024', '13.06.2028', 'Suzhou Inovance Technology', 'MCTC-MCB-C3', '/uploads/sertifikalar/Maiin Board-09052024-13062028-mctc-mcb-c3-(mctc-mcb-c3).pdf'),
	(43, 7, 'LDsq08-0111-0238-24', '11.01.2024', '10.01.2029', 'İNTERLİFT', 'FocusPRO', '/uploads/sertifikalar/Maiin Board-11012024-10012029-interlift-(focuspro).pdf'),
	(44, 7, 'LDsq08-0428-0199-23', '28.04.2023', '27.04.2028', 'İNTERLİFT', 'FC 81,FOCUS', '/uploads/sertifikalar/Maiin Board-28042023-27042028-interlift-(fc 81-focus).pdf'),
	(45, 6, 'NL17-400-1002-048-15', '25.08.2022', '25.08.2027', 'Arkel', 'ARL-700', '/uploads/sertifikalar/Maiin Board-25082022-25082027-arkel-(arl-700).pdf'),
	(46, 6, 'NL24-400-1002-415-04', '30.09.2024', '-', 'BENNA', 'BENNA PLUS', '/uploads/sertifikalar/Maiin Board-30092024---benna-(benna plus).pdf'),
	(48, 14, 'F-0192/2017', '19.04.2017', '19.04.2027', 'ShenYang Bluelight Automatic Technology Co., Ltd.', 'MU-V61', '/uploads/sertifikalar/Maiin Board-19042017-19042027-shenyang bluelight automatic technology co., ltd.-(mu-v61).pdf'),
	(49, 28, 'SCMB.0119 rev.2', '12/11/2025', '08.10.2027', 'Suzhou Inovance Technology Co., Ltd.', 'MCTC-SCB-A1', '/uploads/sertifikalar/Maiin Board-12112025-08102027-suzhou inovance technology co., ltd.-(mctc-scb-a1).pdf'),
	(50, 28, '10.03.5523', '27.02.2025', '26.02.2035', 'Suzhou Inovance Technology Co., Ltd.', 'MCTC-SCB-A4(a), MCTC-SCB-A5(a)', '/uploads/sertifikalar/Maiin Board-27022025-26022035-suzhou inovance technology co., ltd.-(mctc-scb-a4(a)- mctc-scb-a5(a)).pdf'),
	(51, 28, 'SCMB.0120 rev.2', '09.10.2017', '08.10.2027', 'Suzhou Inovance Technology Co., Ltd.', 'MCTC-SCB-D', '/uploads/sertifikalar/Maiin Board-09102017-08102027-suzhou inovance technology co., ltd.-(mctc-scb-d).pdf'),
	(52, 28, '10.03.5525', '24.02.2025', '23.02.2035', 'Suzhou Inovance Technology Co., Ltd.', 'MCTC-SCB-D4(a), MCTC-SCB-D5(a)', '/uploads/sertifikalar/Maiin Board-24022025-23022035-suzhou inovance technology co., ltd.-(mctc-scb-d4(a)- mctc-scb-d5(a)).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
