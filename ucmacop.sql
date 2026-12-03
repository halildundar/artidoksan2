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

-- Dumping structure for table artidoksancert.ucm-acop
CREATE TABLE IF NOT EXISTS `ucm-acop` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` varchar(255) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) DEFAULT NULL,
  `tip` varchar(6540) DEFAULT NULL,
  `cert_filepath` varchar(6540) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.ucm-acop: ~50 rows (approximately)
INSERT INTO `ucm-acop` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `cert_filepath`) VALUES
	(1, '7', 'LDsq08-0813-0084-21', '13.08.2021', '12.08.2026', 'VOLARE', 'MB', '/uploads/sertifikalar/UCM-ACOP-13082021-12082026-volare-(mb).pdf'),
	(2, '7', 'NL20-400-1002-337-01', '24.09.2020', '24.09.2025', 'EKER', 'EKR600', '/uploads/sertifikalar/UCM-ACOP-24092020-24092025-eker-(ekr600).pdf'),
	(3, '6', 'NL16-400-1002-179-29', '04.12.2021', '04.12.2026', 'KINETEK KDS', 'DB3-2x1400', '/uploads/sertifikalar/UCM-ACOP-04122021-04122026-kinetek kds-(db3-2x1400).pdf'),
	(4, '10', 'LF/KSA/A-C-0280/21', '04.12.2021', '04.12.2026', 'KINETEK KDS', 'DB1-510-840', '/uploads/sertifikalar/UCM-ACOP-04122021-04122026-kinetek kds-(db1-510-840).pdf'),
	(5, '6', 'NL13-400-1002-182-06', '27.09.2018', '18.09.2022', 'AKIŞ', 'AEMF1,AEMF2,AEMF3,AEMF4,AEMF5,AEMF6,AEMF7,AEMF8', '/uploads/sertifikalar/UCM-ACOP-27092018-18092022-akis-(aemf1-aemf2-aemf3-aemf4-aemf5-aemf6-aemf7-aemf8).pdf'),
	(6, '14', 'EU-BD 845/1', '18.07.2016', '-', 'MAYR', 'RTW 150,RTW 200,RTW 250,RTW 350', '/uploads/sertifikalar/UCM-ACOP-18072016---mayr-(rtw 150-rtw 200-rtw 250-rtw 350).pdf'),
	(7, '6', 'NL18-400-1002-295-01', '15/09/2023', '15/09/2028', 'Shenyang Bluelight Drive Technology Co.,Ltd', 'BLB', '/uploads/sertifikalar/UCM-ACOP-15092023-15092028-shenyang bluelight drive technology co.,ltd-(blb).pdf'),
	(8, '6', 'NL20-400-1002-036-37', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'BR-150S-BR-525S', '/uploads/sertifikalar/UCM-ACOP-02102020-02102025-akar asansor-(br-150s-br-525s).pdf'),
	(9, '6', 'NL20-400-1002-036-38', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'BR-500D-BR-900D', '/uploads/sertifikalar/UCM-ACOP-02102020-02102025-akar asansor-(br-500d-br-900d).pdf'),
	(10, '6', 'NL20-400-1002-036-39', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'BR-950D-BR-1400D', '/uploads/sertifikalar/UCM-ACOP-02102020-02102025-akar asansor-(br-950d-br-1400d).pdf'),
	(11, '6', 'NL20-400-1002-036-40', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'BR-2200D-BR-3200D', '/uploads/sertifikalar/UCM-ACOP-02102020-02102025-akar asansor-(br-2200d-br-3200d).pdf'),
	(12, '6', 'NL20-400-1002-036-42', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'BR-3100D-BR-4000D', '/uploads/sertifikalar/UCM-ACOP-02102020-02102025-akar asansor-(br-3100d-br-4000d).pdf'),
	(13, '6', 'NL20-400-1002-243-02', '03.03.2020', '03.03.2025', 'ALBERTO SASSİ', 'DGXY', '/uploads/sertifikalar/UCM-ACOP-03032020-03032025-alberto sassi-(dgxy).pdf'),
	(14, '27', 'EPDS 017/1', '21.12.2016', '-', 'ALBERTO SASSİ', 'DFXY', '/uploads/sertifikalar/UCM-ACOP-21122016---alberto sassi-(dfxy).pdf'),
	(15, '10', 'LF/KSA/A-C-0214/18', '05.09.2024', '-', 'CEG MOTOR', 'ESB-T', '/uploads/sertifikalar/UCM-ACOP-05092024---ceg motor-(esb-t).pdf'),
	(16, '10', 'LF/KSA/A-C-0235/19', '05.09.2025', '-', 'CEG MOTOR', 'EBT-E', '/uploads/sertifikalar/UCM-ACOP-05092025---ceg motor-(ebt-e).pdf'),
	(17, '10', 'LF/KSA/A-C-0261/20', '05.09.2025', '-', 'CEG MOTOR', 'EBT-L', '/uploads/sertifikalar/UCM-ACOP-05092025---ceg motor-(ebt-l).pdf'),
	(18, '10', 'LF/KSA/A-C-0273/21', '05.09.2025', '-', 'CEG MOTOR', 'ESB-TE', '/uploads/sertifikalar/UCM-ACOP-05092025---ceg motor-(esb-te).pdf'),
	(19, '10', 'LF/KSA/A-C-0309/23', '05.09.2025', '-', 'CEG MOTOR', 'ESB-L', '/uploads/sertifikalar/UCM-ACOP-05092025---ceg motor-(esb-l).pdf'),
	(20, '10', 'LF/KSA/A-C-0358/24', '05.09.2025', '-', 'CEG MOTOR', 'ESB-X', '/uploads/sertifikalar/UCM-ACOP-05092025---ceg motor-(esb-x).pdf'),
	(21, '10', 'LF/KSA/A-C-0359/24', '05.09.2025', '-', 'CEG MOTOR', 'ESB-Y', '/uploads/sertifikalar/UCM-ACOP-05092025---ceg motor-(esb-y).pdf'),
	(22, '14', 'EU-BD 1017', '05.09.2025', '-', 'CEG MOTOR', 'ESB', '/uploads/sertifikalar/UCM-ACOP-05092025---ceg motor-(esb).pdf'),
	(23, '28', 'SCMB.0061', '17.01.2017', '-', 'XINDA', 'DB', '/uploads/sertifikalar/UCM-ACOP-17012017---xinda-(db).pdf'),
	(24, '28', 'SCMB.0056', '24.10.2016', '-', 'XINDA', 'DZS', '/uploads/sertifikalar/UCM-ACOP-24102016---xinda-(dzs).pdf'),
	(25, '28', 'SCMB.077', '03.05.2017', '-', 'XINDA', 'PZ-28', '/uploads/sertifikalar/UCM-ACOP-03052017---xinda-(pz-28).pdf'),
	(26, '14', 'EU-D 893', '06.05.2016', '-', 'SUZHOU TORİN', 'SPZ300', '/uploads/sertifikalar/UCM-ACOP-06052016---suzhou torin-(spz300).pdf'),
	(27, '14', 'EU-BD 877', '06.05.2-16', '-', 'SUZHOU TORIN', 'PZ300C', '/uploads/sertifikalar/UCM-ACOP-06052-16---suzhou torin-(pz300c).pdf'),
	(28, '14', 'EU-BD 1129', '13-02.2022', '-', 'SUZHOU TORIN', 'FZD12AB', '/uploads/sertifikalar/UCM-ACOP-13-022022---suzhou torin-(fzd12ab).pdf'),
	(29, '14', 'EU-BD 1014/1', '26.09.2016', '-', 'MAYR', 'RTW 600,RTW 800,RTW 1000,RTW 2000', '/uploads/sertifikalar/UCM-ACOP-26092016---mayr-(rtw 600-rtw 800-rtw 1000-rtw 2000).pdf'),
	(30, '28', 'SCMB.0152.REV1', '03.02.2023', '25.06.2028', 'HEPU POWER', 'GZD-2(2x750Nm),GZD-2(2x1330Nm),GZD-2(2x2400Nm),GZD-2(2x750Nm)', '/uploads/sertifikalar/UCM-ACOP-03022023-25062028-hepu power-(gzd-2(2x750nm)-gzd-2(2x1330nm)-gzd-2(2x2400nm)-gzd-2(2x750nm)).pdf'),
	(31, '28', 'SCMB.0116rev.1', '09.07.2019', '-', 'HEPU POWER', 'GZD-3(2x1300)', '/uploads/sertifikalar/UCM-ACOP-09072019---hepu power-(gzd-3(2x1300)).pdf'),
	(32, '6', 'NL22-400-1002-295-02', '15.09.2023', '07.09.2027', 'Shenyang Bluelight', 'BLS', '/uploads/sertifikalar/UCM-ACOP-15092023-07092027-shenyang bluelight-(bls).pdf'),
	(33, '7', 'LDsq09-0327-0405-24', '27.07.2023', '26.07.2028', 'JUPA', 'MF', '/uploads/sertifikalar/UCM-ACOP-27072023-26072028-jupa-(mf).pdf'),
	(34, '6', 'NL17-400-1002-263-01', '17.11.2017', '-', 'MONADRIVE', 'EMK7K-2x425,EMK9K-2x975,EMK12K-2x2150', '/uploads/sertifikalar/UCM-ACOP-17112017---monadrive-(emk7k-2x425-emk9k-2x975-emk12k-2x2150).pdf'),
	(35, '6', 'NL17-4001002-263-02', '17/11/2022', '17/11/2027', 'MONADRIVE', 'EMM1K-2x1400, EMM2K-2x2500', '/uploads/sertifikalar/UCM-ACOP-17112022-17112027-monadrive-(emm1k-2x1400- emm2k-2x2500).pdf'),
	(36, '2', '2195-LD-2107608', '17.03.2021', '16.03.2026', 'ASTES', 'AST325,AST600', '/uploads/sertifikalar/UCM-ACOP-17032021-16032026-astes-(ast325-ast600).pdf'),
	(37, '28', 'SCMB.0036 rev.5', '12.04.2023', '18.05.2027', 'Zhejiang Furder Drive', 'VED40', '/uploads/sertifikalar/UCM-ACOP-12042023-18052027-zhejiang furder drive-(ved40).pdf'),
	(38, '7', 'LDsq08-0811-0083-21', '11.08.2021', '10.08.2026', 'NAGEL', 'NMF.275,NMF.300', '/uploads/sertifikalar/UCM-ACOP-11082021-10082026-nagel-(nmf.275-nmf.300).pdf'),
	(40, '7', 'LDsq08-1210-0099-21', '10.12.2021', '09.12.2026', 'İLALİFT', 'EMY', '/uploads/sertifikalar/UCM-ACOP-10122021-09122026-ilalift-(emy).pdf'),
	(41, '7', 'LDsq08-0813-0084-21', '13.08.2021', '12.08.2026', 'VOLARE', 'MB', '/uploads/sertifikalar/UCM-ACOP-13082021-12082026-volare-(mb).pdf'),
	(42, '6', 'NL25-400-1002-182-08 ', '17.11.2025', '17.11.2030', 'AKIŞ', 'AEMF450', '/uploads/sertifikalar/UCM-ACOP-17112025-17112030-akis-(aemf450).pdf'),
	(43, '6', 'NL16-400-1002-179-26', '05.12.2021', '05.12.2026', 'KINETEK KDS', 'DB3-2X450', '/uploads/sertifikalar/UCM-ACOP-05122021-05122026-kinetek kds-(db3-2x450).pdf'),
	(44, '6', 'NL13-400-1002-179-19', '05.12.2021', '05.12.2026', 'KINETEK KDS', 'ZTW445-2x500', '/uploads/sertifikalar/UCM-ACOP-05122021-05122026-kinetek kds-(ztw445-2x500).pdf'),
	(45, '14', 'EU-BD 939/2', '08.12.2021', '08.12.2031', 'KLEEMAN', 'PZ1600B', '/uploads/sertifikalar/UCM-ACOP-08122021-08122031-kleeman-(pz1600b).pdf'),
	(46, '6', 'NL19-400-1002-263-03', '03.05.2019', '03.05.2019', 'MOVADRIVE', 'EMM600', '/uploads/sertifikalar/UCM-ACOP-03052019-03052019-movadrive-(emm600).pdf'),
	(47, '28', 'SCMB.0036', '18.05.2027', '-', 'FURDER', 'VED40', '/uploads/sertifikalar/UCM-ACOP-18052027---furder-(ved40).pdf'),
	(48, '6', 'NL16-400-1002-182-06', '31.01.2023', '06.12.2027', 'AKIŞ', 'AEMF220, AEMF550, AEMF650, AEMF750, AEMF900, AEMF1300, AEMF1400', '/uploads/sertifikalar/UCM-ACOP-31012023-06122027-akis-(aemf220- aemf550- aemf650- aemf750- aemf900- aemf1300- aemf1400).pdf'),
	(49, '10', 'LF/KSA/A-C-0293/22', '26/10/2022', '26/10/2027', 'ZHEJIANG XIZI FORVORDA', 'ZSD1-770', '/uploads/sertifikalar/UCM-ACOP-26102022-26102027-zhejiang xizi forvorda-(zsd1-770).pdf'),
	(50, '14', 'U-BD 108', '26/10/2022', '26/10/2027', 'ZHEJIANG XIZI FORVORDA', 'ZZD1-110', '/uploads/sertifikalar/UCM-ACOP-26102022-26102027-zhejiang xizi forvorda-(zzd1-110).pdf'),
	(51, '14', 'EU-BD 1086', '26/10/2022', '26/10/2027', 'ZHEJIANG XIZI FORVORDA', 'ZZD1-2000', '/uploads/sertifikalar/UCM-ACOP-26102022-26102027-zhejiang xizi forvorda-(zzd1-2000).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
