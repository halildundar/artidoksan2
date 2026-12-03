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

-- Dumping structure for table artidoksancert.fren
CREATE TABLE IF NOT EXISTS `fren` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` int(11) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) NOT NULL,
  `tip` varchar(6540) NOT NULL,
  `hiz` varchar(50) NOT NULL,
  `kapasite` varchar(50) NOT NULL,
  `cert_filepath` varchar(6540) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=75 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.fren: ~66 rows (approximately)
INSERT INTO `fren` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `hiz`, `kapasite`, `cert_filepath`) VALUES
	(1, 7, 'LDsq08-0228-0113-22', '28.02.2022', '27.02.2027', 'ERKANLIFT', 'EL-7,EL-8', '2,16m/s', '2700kg,2400kg', '/uploads/sertifikalar/SAFETY GEAR-28022022-27022027-erkanlift-(el-7-el-8).pdf'),
	(2, 5, 'LS-B-0141/22', '10.01.2022', '09.01.2027', 'ZORLU', 'Z08', '1.0m/s', '2400kg', '/uploads/sertifikalar/Safety Gear-10012022-09012027-zorlu-(z08).pdf'),
	(3, 7, 'LDsq08-0608-0135-22', '08.06.2022', '07.06.2027', 'METROPLAST', 'PRO2000-I,PRO2000-II', '1.6m/s', '1700kg', '/uploads/sertifikalar/Safety Gear-08062022-07062027-metroplast-(pro2000-i-pro2000-ii).pdf'),
	(4, 10, 'LF/KSA/A-C-0118/7', '06.04.2017', '-', 'ZORLU', 'Z-07', '1.6m/s', '1600kg', '/uploads/sertifikalar/Safety Gear-06042017---zorlu-(z-07).pdf'),
	(5, 5, 'LS-B-0136/21', '09.04.2021', '08.04.2026', 'ZORLU ASANSÖR', 'ZA&ET F01', '1.0m/s', '2300kg', '/uploads/sertifikalar/Safety Gear-09042021-08042026-zorlu asansor-(za&et f01).pdf'),
	(6, 6, 'NL22-400-1002-060-12', '30.10.2022', '31.10.2027', 'YÜKSEL-İŞ ASANSÖR', 'SGP', '1.6', '3600', '/uploads/sertifikalar/SAFETY GEAR-30102022-31102027-yuksel-is asansor-(sgp).pdf'),
	(7, 7, 'LDsq08-0117-0191-23', '17.01.2023', '16.01.2028', 'ELKO', 'EFR 5,EFR 6,EFR 7', '-', '-', '/uploads/sertifikalar/SAFETY GEAR-17012023-16012028-elko-(efr 5-efr 6-efr 7).pdf'),
	(8, 7, 'LDsq09-0312-0057-21', '12.03.2021', '11.03.2022', 'ELKO', 'EFR-1,EFR-2,EFR-8,EFR-9,EFR-8-T8,EFR-9-T9', '-', '-', '/uploads/sertifikalar/SAFETY GEAR-12032021-11032022-elko-(efr-1-efr-2-efr-8-efr-9-efr-8-t8-efr-9-t9).pdf'),
	(9, 7, 'NL07-400-1002-100-01', '20.04.2016', '31.03.2021', 'COBIANCHI', 'PC24DA,PC24DO,PC24UP,PC24GA,PC24GO,PC24GU', '-', '-', '/uploads/sertifikalar/SAFETY GEAR-20042016-31032021-cobianchi-(pc24da-pc24do-pc24up-pc24ga-pc24go-pc24gu).pdf'),
	(10, 2, '2195-LD-2310905', '19.04.2023', '18.04.2028', 'ASPAR', 'ALY02', '2', '3145', '/uploads/sertifikalar/Safety Gear-19042023-18042028-aspar-(aly02).pdf'),
	(11, 18, '1957/TE/12.08.2024', '12.08.2024', '12.08.2029', 'AKSÖZ MAKİNA', 'ALYO05', '-', '-', '/uploads/sertifikalar/Safety Gear-12082024-12082029-aksoz makina-(alyo05).pdf'),
	(12, 18, '1958K/TE/19.02.2024', '19.02.2024', '04.11.2027', 'AKSÖZ MAKİNA', 'ALY006', '-', '-', '/uploads/sertifikalar/Safety Gear-19022024-04112027-aksoz makina-(aly06).pdf'),
	(13, 12, 'I-61-23391/18/ZZ', '25.10.2018', '25.10.2023', 'HASKAR', 'HKF 05', '-', '-', '/uploads/sertifikalar/Safety Gear-25102018-25102023-haskar-(hkf 05).pdf'),
	(14, 10, 'LF/KSA/A-C-0044/17', '10.04.2017', '-', 'ZORLU', 'Z-09', '-', '-', '/uploads/sertifikalar/Safety Gear-10042017---zorlu-(z-09).pdf'),
	(15, 5, 'LS-B-0141/22', '10.01.2022', '09.01.2027', 'ZORLU', 'Z08', '-', '-', '/uploads/sertifikalar/Safety Gear-10012022-09012027-zorlu-(z08).pdf'),
	(16, 18, '2035/TE/10.02.2023', '10.02.2023', '10.02.2028', 'LANGFAN DONGFANG GUOLİ', 'AQ10A', '-', '-', '/uploads/sertifikalar/SAFETY GEAR-10022023-10022028-langfan dongfang guoli-(aq10a).pdf'),
	(17, 5, 'LS-B-0181/24', '30.07.2024', '29.07.2029', 'ZORLU', 'Z-11', '1.6', '2150', '/uploads/sertifikalar/SAFETY GEAR-30072024-29072029-zorlu-(z-11).pdf'),
	(18, 10, 'LF/KSA/A-C-0048/17', '03.04.2017', '-', 'ÖNERSAN', 'ONF-01', '-', '-', '/uploads/sertifikalar/Safety Gear-03042017---onersan-(onf-01).pdf'),
	(19, 10, 'LF/KSA/A-C-0064/16', '07.04.2016', '-', 'BEŞLER', 'BŞL-07', '-', '-', '/uploads/sertifikalar/Safety Gear-07042016---besler-(bsl-07).pdf'),
	(20, 10, 'LF/KSA/A-C-0065/16', '07.04.2016', '-', 'BEŞLER', 'BŞL-08', '-', '-', '/uploads/sertifikalar/Safety Gear-07042016---besler-(bsl-08).pdf'),
	(21, 10, 'LF/KSA/A-C-0224/18', '01.10.2018', '-', 'BEŞLER', 'BŞL-09,BŞL-09.B', '-', '-', '/uploads/sertifikalar/Safety Gear-01102018---besler-(bsl-09-bsl-09.b).pdf'),
	(22, 5, 'LS-B-111/19', '20.03.2019', '19.03.2024', 'BEŞLER', 'BŞL-10', '-', '-', '/uploads/sertifikalar/Safety Gear-20032019-19032024-besler-(bsl-10).pdf'),
	(23, 5, 'LS-B-0138/21', '23.06.2021', '22.06.2026', 'BEŞLER', 'BŞL-20,BŞL-21', '-', '-', '/uploads/sertifikalar/Safety Gear-23062021-22062026-besler-(bsl-20-bsl-21).pdf'),
	(24, 7, 'LDsq08-0816-0156-22', '16.08.2022', '15.08.2027', 'ÖZBEŞLER', 'SKY 3000+A3', '-', '-', '/uploads/sertifikalar/Safety Gear-16082022-15082027-ozbesler-(sky 3000+a3).pdf'),
	(25, 7, 'LF/KSA/A-C-0210/18', '05.06.2018', '-', 'BARAS', 'KYM-02', '-', '-', '/uploads/sertifikalar/Safety Gear-05062018---baras-(kym-02).pdf'),
	(26, 7, 'LS-B-0146/22', '05.09.2022', '04.09.2027', 'FRENO ASANSÖR', 'KYM-01', '-', '-', '/uploads/sertifikalar/Safety Gear-05092022-04092027-freno asansor-(kym-01).pdf'),
	(27, 7, 'LDsq08-0310-0012-20', '10.03.2020', '09.03.2025', 'BALAT', 'KML3000', '-', '-', '/uploads/sertifikalar/Safety Gear-10032020-09032025-balat-(kml3000).pdf'),
	(28, 7, 'LDsq08-0605-0202-23', '05.06.2023', '04.06.2028', 'KOZAN', 'KSF-01,KSF-02', '-', '-', '/uploads/sertifikalar/Safety Gear-05062023-04062028-kozan-(ksf-01-ksf-02).pdf'),
	(29, 7, 'LDsq08-0812-0152-22', '12.08.2022', '11.08.2027', 'SELKAS', 'SLK SG-1-1', '2.16', '2000', '/uploads/sertifikalar/Safety Gear-12082022-11082027-selkas-(slk sg-1-1).pdf'),
	(30, 7, 'LDsq08-0430-0070-21', '30.04.2021', '29.04.2026', 'SELKAS', 'SLK SG-2', '1.5', '2000', '/uploads/sertifikalar/Safety Gear-30042021-29042026-selkas-(slk sg-2).pdf'),
	(32, 12, 'I-61-00691/19/ZZ', '18.03.2019', '18.03.2024', 'CANLIFT', 'CL SG-P', '1.0', '2000', '/uploads/sertifikalar/Safety Gear-18032019-18032024-canlift-(cl sg-p).pdf'),
	(33, 7, 'LDsq08-0816-0154-22', '16.08.2022', '15.08.2027', 'ÖZBEŞLER', 'ÖBM-KF 04-09,ÖBM-KF 04-16,', '1.6', '2000', '/uploads/sertifikalar/Safety Gear-16082022-15082027-ozbesler-(obm-kf 04-09-obm-kf 04-16-).pdf'),
	(34, 7, 'LDsq08-0228-0111-22', '28.02.2022', '27.02.2027', 'ERKANLIFT', 'EL-6', '2.16', '2000', '/uploads/sertifikalar/Safety Gear-28022022-27022027-erkanlift-(el-6).pdf'),
	(35, 7, 'LDsq08-0228-0115-22', '28.02.2022', '27.02.2027', 'ERKANLIFT', 'EL-9', '1.5', '2500', '/uploads/sertifikalar/Safety Gear-28022022-27022027-erkanlift-(el-9).pdf'),
	(36, 10, 'LF/KSA/A-C-0039/17', '07.06.2017', '-', 'MENEVİŞLER', 'MPS2', '1,6', '2300', '/uploads/sertifikalar/SAFETY GEAR-07062017---menevisler-(mps2).pdf'),
	(37, 7, 'LDsq08-0309-0119-22', '09.03.2022', '08.03.2027', 'ERKANLIFT', 'EL-10', '2,16', '4500', '/uploads/sertifikalar/Safety Gear-09032022-08032027-erkanlift-(el-10).pdf'),
	(38, 30, 'TRI/DAS.IV-A/000476-R2/23', '12.09.2017', '04.12.2023', 'LUEZARECO. S.L', 'SCL IT150', '1.0', '-', '/uploads/sertifikalar/Safety Gear-12092017-04122023-schlosser-(scl it150).pdf'),
	(39, 5, 'LS-B-0145/22', '22.08.2022', '21.08.2027', 'ZORLU', 'Z-10', '1.0', '3000', '/uploads/sertifikalar/Safety Gear-22082022-21082027-zorlu-(z-10).pdf'),
	(40, 5, 'LS/C-02024/24', '02.09.2024', '13.06.2025', 'TMS', 'T-4', '-', '-', '/uploads/sertifikalar/Safety Gear-02092024-13062025-tms-(t-4).pdf'),
	(41, 10, 'LF/KSA/A-C-0149/17', '07.06.2017', '-', 'AYHA', 'AYHA 2000 KF-9,AYHA 2000 KF-16', '-', '-', '/uploads/sertifikalar/Safety Gear-07062017---ayha-(ayha 2000 kf-9-ayha 2000 kf-16).pdf'),
	(42, 30, 'TRI/DAS.IV-A/001322/20', '08.05.2020', '-', 'LUEZAR-ECO,S.L.', 'SLC-2500-S,SLC-2500-HS', '-', '-', '/uploads/sertifikalar/Safety Gear-08052020---luezar-eco,s.l.-(slc-2500-s-slc-2500-hs).pdf'),
	(43, 5, 'LS-B-0154/23', '03.10.2023', '-', 'AYHA', 'AYHA 2000-II', '-', '-', '/uploads/sertifikalar/Safety Gear-03102023---ayha-(ayha 2000-ii).pdf'),
	(44, 14, 'EU-SG 517/1', '20.04.2021', '-', 'PFB', 'BP-3,BP-3S', '-', '-', '/uploads/sertifikalar/Safety Gear-20042021---pfb-(bp-3-bp-3s).pdf'),
	(45, 7, 'LDsq08-0512-0019-20', '12.05.2020', '11.05.2025', 'KALKAN', 'MK', '-', '-', '/uploads/sertifikalar/Safety Gear-12052020-11052025-kalkan-(mk).pdf'),
	(46, 6, 'NL13-400-1002-047-10', '23.05.024', '23.05.2029', 'ZORLU', 'Z-03 B-PSG,Z-03-T PSG', '-', '-', '/uploads/sertifikalar/Safety Gear-2305024-23052029-zorlu-(z-03 b-psg-z-03-t psg).pdf'),
	(47, 7, 'LDsq08-0704-0207-23', '04.07.2023', '03.07.2028', 'BNT İNOVASYON', 'BNT 01,BNT 02', '-', '-', '/uploads/sertifikalar/Safety Gear-04072023-03072028-bnt inovasyon-(bnt 01-bnt 02).pdf'),
	(48, 7, 'LDsq08-1124-0184-22', '17.01.2025', '16.01.2026', 'KOÇAK ASANSÖR', 'TGR', '-', '-', '/uploads/sertifikalar/Safety Gear-17012025-16012026-kocak asansor-(tgr).pdf'),
	(49, 7, 'LDsq08-0608-0136-22', '05.05.2023', '07.06.2027', 'METROPLAST', 'PRO 2000-S-I,PRO 2000S-II', '-', '-', '/uploads/sertifikalar/Safety Gear-05052023-07062027-metroplast-(pro 2000-s-i-pro 2000s-ii).pdf'),
	(50, 7, 'LDsq08-1114-0268-24', '14.10.2024', '13.10.2029', 'NESİL LİFT', 'NEF 7,NEF 9', '-', '-', '/uploads/sertifikalar/Safety Gear-14102024-13102029-nesil lift-(nef 7-nef 9).pdf'),
	(51, 18, '875/TE/30.10.2017', '30.10.2017', '30.10.2022', 'AKSÖZ ', 'ALY02', '-', '-', '/uploads/sertifikalar/Safety Gear-30102017-30102022-aksoz-(aly02).pdf'),
	(52, 6, 'NL08-400-1002-100-02', '15.03.2021', '15.03.2026', 'COBIANCHI', 'PC13DA, PC13DO, PC13UP, PC13GA, PC13GO, PC13GU', '3.5', '2200', '/uploads/sertifikalar/Safety Gear-15032021-15032026-cobianchi-(pc13da- pc13do- pc13up- pc13ga- pc13go- pc13gu).pdf'),
	(53, 6, 'NL13-400-1002-047-10', '23.05.2024', '23.05.2029', 'ZORLU', 'Z-03 B-PSG, Z-03-T PSG', '2.50', '2855', '/uploads/sertifikalar/Safety Gear-23052024-23052029-zorlu-(z-03 b-psg- z-03-t psg).pdf'),
	(54, 2, '2195-LD-2229401', '21.10.2022', '20.10.2027', 'METROPLAST', 'HD,VINI', '-', '-', '/uploads/sertifikalar/Safety Gear-21102022-20102027-metroplast-(hd-vini).pdf'),
	(55, 7, 'LDsq08-0228-0112-22', '28/02/2022', '27/02/2027', 'ERKANLIFT', 'EL-5', '-', '-', '/uploads/sertifikalar/Safety Gear-28022022-27022027-erkanlift-(el-5).pdf'),
	(56, 7, 'LDdsq08-0714-0299-25', '14.07.2025', '13.07.2030', 'LIFTKEYS', 'LKS F1', '-', '-', '/uploads/sertifikalar/Safety Gear-14072025-13072030-liftkeys-(lks f1).pdf'),
	(57, 7, 'LDsq08-0201-242-24', '01.02.2024', '31.01.2029', 'BALAT', 'KML-B-16-5000,KLM-B-16-6000', '-', '-', '/uploads/sertifikalar/Safety Gear-01022024-31012029-balat-(kml-b-16-5000-klm-b-16-6000).pdf'),
	(58, 5, 'LS-B-0198/25', '18.12.2025', '17.12.2030', 'BEŞLER', 'BŞL-13', '-', '-', '/uploads/sertifikalar/Safety Gear-18122025-17122030-besler-(bsl-13).pdf'),
	(59, 7, 'LDsq08-1109-0042-25', '09.11.2025', '08.11.2030', 'PROLİFT', 'PRL-13 SG 2000 TR 16-9', '2.62', '2000', '/uploads/sertifikalar/Safety Gear-09112025-08112030-prolift-(prl-13 sg 2000 tr 16-9).pdf'),
	(60, 10, 'QA-C-1599/25', '11/10/2025', '11/10/2030', 'Shijiazhuang Tong’an Machinery Co., Ltd.', 'AQ1, AQ2, AQ5Z, AQ32KB, AQ10A', '2,5', '5000', '/uploads/sertifikalar/Safety Gear-11102025-11102030-shijiazhuang tong’an machinery co., ltd.-(aq1- aq2- aq5z- aq32kb- aq10a).pdf'),
	(61, 28, 'SCMB.0347', '03/01/2022', '02/01/2032', 'Hangzhou Huning Elevator Parts Co., Ltd.', 'QJ2500A1', '2,23', '3500', '/uploads/sertifikalar/Safety Gear-03012022-02012032-hangzhou huning elevator parts co., ltd.-(qj2500a1).pdf'),
	(62, 28, 'SCMB.0346', '03/01/2022', '02/01/2032', 'Hangzhou Huning Elevator Parts Co., Ltd.', 'HN2500D5', '3,56', '3100', '/uploads/sertifikalar/Safety Gear-03012022-02012032-hangzhou huning elevator parts co., ltd.-(hn2500d5).pdf'),
	(63, 28, 'SCMB.0345', '03/01/2022', '02/01/2032', 'Hangzhou Huning Elevator Parts Co., Ltd.', 'HN2500D4', '3,56', '1600', '/uploads/sertifikalar/Safety Gear-03012022-02012032-hangzhou huning elevator parts co., ltd.-(hn2500d4).pdf'),
	(64, 28, 'SCMB.0344', '03/01/2022', '02/01/2032', 'Hangzhou Huning Elevator Parts Co., Ltd.', 'HN2500D4', '3,56', '3100', '/uploads/sertifikalar/Safety Gear-03012022-02012032-hangzhou huning elevator parts co., ltd.-(hn2500d4).pdf'),
	(65, 28, 'SCMB.0343', '03/01/2022', '02/01/2032', 'Hangzhou Huning Elevator Parts Co., Ltd.', 'HN2500D1', '2,56', '1600', '/uploads/sertifikalar/Safety Gear-03012022-02012032-hangzhou huning elevator parts co., ltd.-(hn2500d1).pdf'),
	(66, 28, 'SCMB.0342', '03/01/2022', '02/01/2032', 'Hangzhou Huning Elevator Parts Co., Ltd.', 'HN2500B1', '3,23', '3200', '/uploads/sertifikalar/Safety Gear-03012022-02012032-hangzhou huning elevator parts co., ltd.-(hn2500b1).pdf'),
	(67, 28, 'SCMB.0209.rev.1', '18.03.2019', '18.03.2029', 'Zhenjiang Chaoyang Electromechanical  Scientifical Co., Ltd.', 'CYAQ11D', '3,23', '2000', '/uploads/sertifikalar/Safety Gear-18032019-18032029-zhenjiang chaoyang electromechanical  scientifical co., ltd.-(cyaq11d).pdf'),
	(68, 28, 'SCMB.0206.rev.1', '18.03.2019', '18.03.2029', 'Zhenjiang Chaoyang Electromechanical  Scientifical Co., Ltd.', 'CYAQ11C', '3,23', '1600', '/uploads/sertifikalar/Safety Gear-18032019-18032029-zhenjiang chaoyang electromechanical  scientifical co., ltd.-(cyaq11c).pdf'),
	(69, 28, 'SCMB.0163.rev.1', '18.03.2019', '18.03.2029', 'Zhenjiang Chaoyang Electromechanical  Scientifical Co., Ltd.', 'CYAQ11B', '3,23', '5200', '/uploads/sertifikalar/Safety Gear-18032019-18032029-zhenjiang chaoyang electromechanical  scientifical co., ltd.-(cyaq11b).pdf'),
	(70, 22, 'TÜV-A-AT-1-99-101-CEFV-3', '08.01.2016', '07.01.2036', 'Fangvorrichtung', 'SGB01', '2,8', '3700', '/uploads/sertifikalar/Safety Gear-08012016-07012036-fangvorrichtung-(sgb01).pdf'),
	(71, 22, 'TÜV-A-AT-1-99-102-CEFV-3', '08.01.2016', '07.01.2036', 'Fangvorrichtung', 'SGB02', '2,8', '3700', '/uploads/sertifikalar/Safety Gear-08012016-07012036-fangvorrichtung-(sgb02).pdf'),
	(72, 22, 'TÜV-A-AT-1-14-376-CEFV-2', '08.01.2016', '07.01.2036', 'Fangvorrichtung', 'SGB03', '2,8', '3700', '/uploads/sertifikalar/Safety Gear-08012016-07012036-fangvorrichtung-(sgb03).pdf'),
	(73, 22, 'TÜV-A-AT-1-99-104-CEFV-3', '08.01.2016', '07.01.2036', 'Fangvorrichtung', 'SGB05', '2,8', '3700', '/uploads/sertifikalar/Safety Gear-08012016-07012036-fangvorrichtung-(sgb05).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
