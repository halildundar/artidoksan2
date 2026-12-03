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

-- Dumping structure for table artidoksancert.motor
CREATE TABLE IF NOT EXISTS `motor` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` int(11) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) DEFAULT NULL,
  `tip` varchar(6540) DEFAULT NULL,
  `cert_filepath` varchar(6540) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.motor: ~47 rows (approximately)
INSERT INTO `motor` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `cert_filepath`) VALUES
	(9, 7, 'LDsq08-0813-0084-21', '13.08.2021', '12.08.2026', 'VOLARE', 'TSK02', '/uploads/sertifikalar/MOTOR-13082021-12082026-volare-(tsk02).pdf'),
	(10, 6, 'NL20-400-1002-337-01', '24.09.2020', '24.09.2025', 'EKER', 'STRONG,STRONG PLUS', '/uploads/sertifikalar/MOTOR-24092020-24092025-eker-(strong).pdf'),
	(11, 6, 'NL16-400-1002-179-29', '04.12.2021', '04.12.2026', 'KINETEK KDS', 'WJC-1000-100-E', '/uploads/sertifikalar/MOTOR-04122021-04122026-kinetek kds-(wjc-1000-100-e).pdf'),
	(13, 13, '25210119.AAM0D55', '19.06.2021', '18.06.2026', 'AKIŞ', 'AOM 135 S,AOM 135 M,AOM 135 L,AOM 200 S,AOM 200 M, AOM 200 L,AOM M 135 S', '/uploads/sertifikalar/MOTOR-19062021-18062026-akis-(aom 135 s-aom 135 m-aom 135 l-aom 200 s-aom 200 m- aom 200 l-aom m 135 s).pdf'),
	(14, 11, 'EU-BD 845/1', '30.11.2017', '-', 'SICOR', 'RTW 150,200,250,350,450', '/uploads/sertifikalar/MOTOR-30112017---sicor-(rtw 150-200-250-350-450).pdf'),
	(15, 13, '2S210119.AAM0D56', '19.06.2021', '18.06.2026', 'AKIŞ', 'AYG 180 AK1,AYG 180 AK2,AYG 180 AK3,AYG 180 AK4,AYG 180 AK5,AYG 180 AK6,AYG 180 MRL1,AYG 180 MRL2,AYG 180 MRL3,AYG 180 MRL4,AYG 180 MRL5,AYG 180 MRL6,AYG  220 AK22,AYG  220 AK23,AYG  220 AK24,AYG  220 AK25İ,AYG  220 AK26,AYG  220 AK27,AYG  220 AK28,AYG  220 MR', '/uploads/sertifikalar/MOTOR-19062021-18062026-akis-(ayg 180 ak1-ayg 180 ak2-ayg 180 ak3-ayg 180 ak4-ayg 180 ak5-ayg 180 ak6-180 mrl1-ayg 180 mrl2-ayg 180 mrl3-ayg 180 mrl4-ayg 180 mrl5-ayg 180 mrl6-ayg  220 ak22-ayg  220 ak23-ayg  220 ak24-ayg  220 ak25iayg  220 ak26-ayg  220 ak27-ayg  220 ak28-ayg  220 mr).pdf'),
	(16, 6, 'NL18-400-1002-295-01', '15/09/2023', '15/09/2028', 'Shenyang Bluelight Drive Technology Co.,Ltd', 'WYT-T', '/uploads/sertifikalar/MOTOR-15092023-15092028-shenyang bluelight drive technology co.,ltd-(wyt-t).pdf'),
	(17, 2, 'OSE-21-0616/01', '25.05.2021', '27.06.2024', 'EKER', 'STRONG,SMART,ELEGANCE', '/uploads/sertifikalar/MOTOR-25052021-27062024-eker-(strong-smart-elegance).pdf'),
	(18, 21, 'CE.2022.1248', '04.03.2022', '07.01.2025', 'EKER', 'QS-1,QS-2,QS-3,QS-4,QS-5,QS-6,QS-7', '/uploads/sertifikalar/MOTOR-04032022-07012025-eker-(qs-1-qs-2-qs-3-qs-4-qs-5-qs-6-qs-7).pdf'),
	(19, 2, '2195-LD-210708', '17.03.2021', '16.03.2026', 'ASTES', 'AST', '/uploads/sertifikalar/MOTOR-17032021-16032026-astes-(ast).pdf'),
	(20, 6, 'NL20-400-1002-036-37', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'SMT 140AC-10,SMT 140AC-15,SMT 140AC-20,SMT 140BC-10,SMT140BC-15,SMT140 BC-20', '/uploads/sertifikalar/MOTOR-02102020-02102025-akar asansor-(smt 140ac-10-smt 140ac-15-smt 140ac-20-smt 140bc-10-smt140bc-15-smt140 bc-20).pdf'),
	(21, 6, 'NL20-400-1002-036-38', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'SMT 200AC-15,SMT 200AC-17,SMT 200AC-20,SMT 200BC-10,SMT 200BC-15,SMT 200BC-20', '/uploads/sertifikalar/MOTOR-02102020-02102025-akar asansor-(smt 200ac-15-smt 200ac-17-smt 200ac-20-smt 200bc-10-smt 200bc-15-smt 200bc-20).pdf'),
	(22, 6, 'NL20-400-1002-036-39', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'SMT 225AC-20,SMT 225AC-25,SMT 225AC-30', '/uploads/sertifikalar/MOTOR-02102020-02102025-akar asansor-(smt 225ac-20-smt 225ac-25-smt 225ac-30).pdf'),
	(23, 6, 'NL20-400-1002-036-40', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'SMT 250AC-30,SMT 250AC-40,SMT 250AC-50', '/uploads/sertifikalar/MOTOR-02102020-02102025-akar asansor-(smt 250ac-30-smt 250ac-40-smt 250ac-50).pdf'),
	(24, 6, 'NL20-400-1002-036-42', '02.10.2020', '02.10.2025', 'AKAR ASANSÖR', 'SMT25AC-30,SMT 250AC-40,SMT 250AC-50', '/uploads/sertifikalar/MOTOR-02102020-02102025-akar asansor-(smt25ac-30-smt 250ac-40-smt 250ac-50).pdf'),
	(25, 27, 'EPDS 017/1', '21.12.2016', '-', 'ALBERTO SASSİ', 'DFXY', '/uploads/sertifikalar/MOTOR-21122016---alberto sassi-(dfxy).pdf'),
	(26, 6, 'NL20-400-1002-243-02', '03.03.2020', '03.03.2025', 'ALBERTO SASSİ', 'DGXY', '/uploads/sertifikalar/MOTOR-03032020-03032025-alberto sassi-(dgxy).pdf'),
	(27, 10, 'QA-C-1946/24', '05.09.2025', '-', 'CSAG', 'CSAG', '/uploads/sertifikalar/MOTOR-05092025-05092026-csag-(csag).pdf'),
	(28, 28, 'SCMC2.0204', '02.01.2019', '-', 'XINDA', 'DB,DZS,PZ-28', '/uploads/sertifikalar/MOTOR-02012019---xinda-(db-dzs-pz-28).pdf'),
	(29, 14, 'EU-BD 1129', '13.02.2022', '-', 'KLEEMAN', 'GTW9', '/uploads/sertifikalar/MOTOR-13022022---suzhou torin-(fzd12ab).pdf'),
	(30, 14, 'EU-BD 1014/1', '26.09.2016', '-', 'MONTANARİ', 'MGX19,MGV19,MSG19M,MGS19L,MGV20M,MGV20L,MG200.3,MGX21,MGV25S,MGV25M,MGV25ML,MGV25L,MGV34,MGV34S,MGV34M,MGV34ML,MGV34L,MGV34.4,MG34S.6,MGV34.6,MGV34XL,MGX75,MGX80,MDD035,MDD070,MGV30.4,MGV30.6,MGX53,MGX53S', '/uploads/sertifikalar/MOTOR-26092016---montanari-(mgx19-mgv19-msg19m-mgs19l-mgv20m-mgv20l-mg200.3-mgx21-mgv25s-mgv25m-mgv25ml-mgv25l-mgv34-mgv34s-mgv34m-mgv34ml-mgv34l-mgv34.4-mg34s.6-mgv34.6-mgx75-mgx80-mdd035-mdd070-mgv30.4-mgv30.6-mgx53-mgx53s).pdf'),
	(31, 31, '-', '-', '-', 'VOLTRON', 'HSV 80', '/uploads/sertifikalar/MOTOR-----voltron-(hsv 80).pdf'),
	(32, 28, 'MA.0222', '15.06.2017', '14.06.2022', 'HEPU POWER', 'WTD2-P', '/uploads/sertifikalar/MOTOR-15062017-14062022-hepu power-(wtd2-p).pdf'),
	(33, 31, 'SELF DECLERATION', '05.10.2022', '-', 'METROPLAST', 'MT75-24,MT100-24,MT125-24,MT150-24,MT200-24,MT50-32,MT75-32,MT-100-32,MT125-32,MT150-32,MT200-32,MT250-32,MT300-32', '/uploads/sertifikalar/MOTOR-05102022---metroplast-(mt75-24-mt100-24-mt125-24-mt150-24-mt200-24-mt50-32-mt75-32-mt-100-32-mt125-32-mt150-32-mt200-32-mt250-32-mt300-32).pdf'),
	(34, 6, 'NL22-400-1002-295-02', '15.09.2023', '07.09.2027', 'Shenyang Bluelight', 'WYT-L', '/uploads/sertifikalar/MOTOR-15092023-07092027-shenyang bluelight-(wyt-l).pdf'),
	(35, 31, 'SELF DECLERATION', '-', '-', 'SICOR', 'SG58200BF', '/uploads/sertifikalar/MOTOR-----sicor-(sg58200bf).pdf'),
	(36, 31, 'SELF DECLERATION', '10.01.2024', '-', 'HEPU POWER', 'WTD1-B', '/uploads/sertifikalar/MOTOR-10012024---hepu power-(wtd1-b).pdf'),
	(37, 7, 'LDsq09-0327-0405-24', '27.07.2023', '26.07.2028', 'JUPA', 'FM SERIES,MTR SERIES', '/uploads/sertifikalar/MOTOR-27072023-26072028-jupa-(fm series).pdf'),
	(38, 31, '29082201052', '01.11.2021', '31.10.2026', 'CLINDAS', 'MT62,SR82,VL100,CL82,CL62,BR62,BR82,AL4,AL6,AL6P,AL8,AL8P,AL10,,AL10P,AL16,TTR,TT6,TT10,TT20,TT25,TT30,TT35,CC4,CC6,CC8,CC10,CC20,CC25,TB3,TB4,TB5,TB7,TC3,TC4,TC7,EB3,EB4,EB5,EB7,EC3,EC4,EC5,EC7,YA10,YA3,YA4,YA5,YA7,YD4,YD5,YD7,YE10,YB10,TB5,YB7,TB4H,TB5H,TB6H,TB7H', '/uploads/sertifikalar/MOTOR-01112021-31102026-clindas-(mt62-sr82-vl100-cl82-cl62-br62-br82-al4-al6-al6p-al8-al8p-al10--al10p-al16-ttr-tt6-tt10-tt20-tt25-tt30).pdf'),
	(39, 6, 'NL17-400-1002-263-01', '17.11.2017', '-', 'MONADRIVE', 'MCG100,MCG150,MCG200,MCG210,MCG300,MCG350,MCK100. MCK200,MCK300,MCK500,MONA200,MONA200A,MONA320, MONA400,MONA450,MDD070', '/uploads/sertifikalar/MOTOR-17112017---monadrive-(mcg100-mcg150-mcg200-mcg210-mcg300-mcg350-mck100. mck200-mck300-mck500-mona200-mona200a-mona320- mona400-mona450-mdd070).pdf'),
	(40, 2, '2195-LD-2107608', '17.03.2021', '16.03.2025', 'ASTES', 'AST325,AST600', '/uploads/sertifikalar/MOTOR-17032021-16032025-astes-(ast325-ast600).pdf'),
	(41, 28, 'SCMB.0036 rev.5', '12.04.2023', '18.05.2027', 'Zhejiang Furder Drive', 'VED40', '/uploads/sertifikalar/MOTOR-12042023-18052027-zhejiang furder drive-(ved40).pdf'),
	(42, 7, 'LDsq08-0811-0083-21', '11.08.2021', '10.08.2026', 'NAGEL', 'ALP SERİSİ', '/uploads/sertifikalar/MOTOR-11082021-10082026-nagel-(nmf.275-nmf.300).pdf'),
	(43, 33, 'QA-AC-3295/17', '27.08.2020', '27.08.2021', 'ENGİN ASANSÖR', 'E-90,E-125,E-130,E-145,E-160,E-180,ES-320,ENG-1', '/uploads/sertifikalar/MOTOR-27082020-27082021-engin asansor-(e-90-e-125-e-130-e-145-e-160-e-180-es-320-eng-1).pdf'),
	(44, 31, '29082310231', '23.10.2023', '22.10.2028', 'İLA EON', 'P2-8010', '/uploads/sertifikalar/MOTOR-23102023-22102028-ila eon-(p2-8010).pdf'),
	(45, 7, 'LDsq08-0813-0084-21', '13.08.2021', '12.08.2026', 'VOLARE', 'MB', '/uploads/sertifikalar/MOTOR-13082021-12082026-volare-(mb).pdf'),
	(46, 7, 'LD04-1017-0029-17.R01', '17.10.2017', '-', 'NAGEL', 'ÖN,ÖZGEN,PARS,KAYRA', '/uploads/sertifikalar/MOTOR-17102017---nagel-(on-ozgen-pars-kayra).pdf'),
	(47, 6, 'ZTW445-2x500', '05.12.2021', '05.12.2026', 'KINETEK KDS', 'SWTY1-320,WTY1- (450-630) ', '/uploads/sertifikalar/MOTOR-05122021-05122026-kinetek kds-(swty1-320-wty1- (450-630)).pdf'),
	(48, 6, 'NL16-400-1002-179-26', '05.12.2021', '05.12.2026', 'KINETEK KDS', 'WR-(450-200),(1000-200)', '/uploads/sertifikalar/MOTOR-05122021-05122026-kinetek kds-(wr-(450-200)-(1000-200)).pdf'),
	(49, 14, 'EN 60204', '06.06.2026', '06.06.2030', 'KLEEMAN', 'ER3D', '/uploads/sertifikalar/MOTOR-06062026-06062030-kleeman-(er3d).pdf'),
	(50, 28, 'SCMB.0036', '18.05.2027', '-', 'FURDER', 'FRD 32X-1000-175', '/uploads/sertifikalar/MOTOR-18052027---furder-(frd 32x-1000-175).pdf'),
	(51, 13, '2S231031.AAMCO92', '31.10.2023', '30.10.2028', 'AKIŞ', 'VLX-100,VLX-200,VLX-300,VLX-400,VLX-500', '/uploads/sertifikalar/MOTOR-31102023-30102028-akis-(vlx-100-vlx-200-vlx-300-vlx-400-vlx-500).pdf'),
	(52, 13, '2S231031.AAMCO92', '31.10.2023', '30.10.2028', 'AKIŞ', 'AYG 135 S100,AYG 135 S200,AYG 135 S300,AYG 135 S400', '/uploads/sertifikalar/MOTOR-31102023-30102028-akis-(ayg 135 s100-ayg 135 s200-ayg 135 s300-ayg 135 s400).pdf'),
	(53, 13, '2S231031.AAMCO92', '31.10.2023', '30.10.2028', 'AKIŞ', 'ADG 280 63,ADG 280 80,ADG 280 100,ADG 280 127,ADG 280 160,ADG 280 200', '/uploads/sertifikalar/MOTOR-31102023-30102028-akis-(adg 280 63-adg 280 80-adg 280 100-adg 280 127-adg 280 160-adg 280 200).pdf'),
	(54, 13, '2S231031.AAMCO92', '31.10.2023', '30.10.2028', 'AKIŞ', 'AYG 180 AK1,AYG 180 AK2,AYG 180 AK3,AYG 180 AK4,AYG 180 AK5,AYG 180 AK6,AYG 180 MRL1,AYG 180 MRL2,AYG 180 MRL3,AYG 180 MRL4,AYG 180 MRL5,AYG 180 MRL6,AYG  220 AK22,AYG  220 AK23,AYG  220 AK24,AYG  220 AK25İ,AYG  220 AK26,AYG  220 AK27,AYG  220 AK28,AYG  220 MR', '/uploads/sertifikalar/MOTOR-31102023-30102028-akis-(ayg 180 ak1-ayg 180 ak2-ayg 180 ak3-ayg 180 ak4-ayg 180 ak5-ayg 180 ak6-ayg 180 mrl1-ayg 180 mrl2-ayg 180 mrl3-ayg 180 mrl4-ayg 180 mrl5-ayg 180 mrl6-ayg  220 ak22-ayg  220 ak23-ayg  220 ak24-ayg  220 ak25i-ayg  220 ak26-ayg  220 ak27-ayg  220 ak28-ayg  220 mr).pdf'),
	(55, 18, '902925', '31.01.2023', '31.01.2028', 'VALENTEX', 'VLX-100, VLX-200, VLX-250, VLX-300, VLX-400, VLX-500, VLX-600 Valentex PRO VLX-100, VLX-200, VLX-300, VLX-400, VLX-500, VLX-600', '/uploads/sertifikalar/MOTOR-31012023-31012028-valentex-(vlx-100- vlx-200- vlx-300- vlx-400- vlx-500- vlx-600 valentex pro vlx-100- vlx-200- vlx-300- vlx-400- vlx-500- vlx-600).pdf'),
	(56, 10, 'TSX B37003820170166', '12/06/2017', '30.08.2027', 'Zhejiang XIZI Forvorda Electrical Machinery', 'GETM3.2DS, GETM6.3D, GETM5.0D', '/uploads/sertifikalar/MOTOR-12062017-30082027-zhejiang xizi forvorda electrical machinery-(getm3.2ds- getm6.3d- getm5.0d).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
