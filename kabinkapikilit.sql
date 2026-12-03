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

-- Dumping structure for table artidoksancert.kabin-kapi-kilit
CREATE TABLE IF NOT EXISTS `kabin-kapi-kilit` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` int(11) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) NOT NULL,
  `tip` varchar(6540) NOT NULL,
  `cert_filepath` varchar(6540) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.kabin-kapi-kilit: ~61 rows (approximately)
INSERT INTO `kabin-kapi-kilit` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `cert_filepath`) VALUES
	(1, 6, 'LDsqV02-0617-0006-20', '17.06.2020', '16.06.2023', 'LIFTOR', 'LTC', '/uploads/sertifikalar/CAR DOOR LOCKING-17062020-16062023-liftor-(ltc).pdf'),
	(2, 11, '9004122', '08.07.2021', '22.07.2024', 'TECNOLAMA, S.A.', 'BASIC', '/uploads/sertifikalar/CAR DOOR LOCKING-08072021-22072024-tecnolama, s.a.-(basic).pdf'),
	(3, 7, 'LDsqV02-0419-0062-24', '19.04.2024', '18.04.2027', 'ALYANS', 'KMV1', '/uploads/sertifikalar/CAR DOOR LOCKING-19042024-18042027-alyans-(kmv1).pdf'),
	(4, 2, '2195-AS-2424701', '03.09.2024', '02.09.2029', 'MERİH', 'KLT 007', '/uploads/sertifikalar/CAR DOOR LOCKING-03092024-02092029-merih-(klt 007).pdf'),
	(5, 7, 'LDsqV02-0730-0017-21', '30.07.2021', '29.07.2024', 'ASPDOOR', 'PS KB LCK 38', '/uploads/sertifikalar/CAR DOOR LOCKING-30072021-29072024-aspdoor-(ps kb lck 38).pdf'),
	(6, 7, 'LDsqV02-0201-0059-24', '01.02.2024', '31.01.2027', 'HÜRAS', 'H1-1,H2-1,H3-1,H4-1', '/uploads/sertifikalar/CAR DOOR LOCKING-01022024-31012027-huras-(h1-1-h2-1-h3-1-h4-1).pdf'),
	(7, 2, 'AS-2334501', '11.12.2023', '10.12.2028', 'ATERYA', 'C1-T,C2-T,C3-T,C2M,C4M,C6M', '/uploads/sertifikalar/CAR DOOR LOCKING-11122023-10122028-aterya-(c1-t-c2-t-c3-t-c2m-c4m-c6m).pdf'),
	(8, 7, 'LDsq08-0419-0246-24', '19.04.20204', '18.04.2029', 'VAKİT', 'VKT', '/uploads/sertifikalar/CAR DOOR LOCKING-190420204-18042029-vakit-(vkt).pdf'),
	(9, 12, 'I-61-23659/18/ZZ', '06.02.2018', '06.02.2023', 'ONURAS', 'QUATTRODOOR 02', '/uploads/sertifikalar/CAR DOOR LOCKING-06022018-06022023-onuras-(quattrodoor 02).pdf'),
	(10, 6, 'NL17-400-1002-060-10 rev.2', '12.12.2023', '27.07.2027', 'YÜKSELİŞ ASANSÖR', 'YKS15-CDL', '/uploads/sertifikalar/CAR DOOR LOCKING-12122023-27072027-yukselis asansor-(yks15-cdl).pdf'),
	(11, 7, 'LDsqV02-0916-0031-22', '16.11.2022', '15.11.2025', 'MEKİSAN', 'AF16.XX.YY', '/uploads/sertifikalar/CAR DOOR LOCKING-16112022-15112025-mekisan-(af16.xx.yy).pdf'),
	(12, 6, 'NL17-400-1002-061-22', '10.12.2022', '10.12.2026', 'MERİH', 'KLT 006', '/uploads/sertifikalar/CAR DOOR LOCKING-10122022-10122026-merih-(klt 006).pdf'),
	(13, 8, '20-IS-0536-TAT-23-COC-4532', '08.05.2023', '07.05.2024', 'MERİH ASANSÖR', 'KLT 007', '/uploads/sertifikalar/CAR DOOR LOCKING-08052023-07052024-merih asansor-(klt 007).pdf'),
	(14, 6, 'NL16-400-1002-061-18', '12.02.2021', '16.12.2026', 'MERİH ASANSÖR', 'B-01', '/uploads/sertifikalar/CAR DOOR LOCKING-12022021-16122026-merih asansor-(b-01).pdf'),
	(15, 2, 'AS-2227101', '28.09.2022', '27.09.2027', 'YENER-SAN', 'YNR003', '/uploads/sertifikalar/CAR DOOR LOCKING-28092022-27092027-yener-san-(ynr003).pdf'),
	(16, 7, 'LDsqV02-0032-0034-22', '12.10.2021', '12.10.2026', 'BGM DOOR', 'BGM DOOR', '/uploads/sertifikalar/CAR DOOR LOCKING-12102021-12102026-bgm door-(bgm door).pdf'),
	(17, 7, 'LDsq08.0219.0010.20', '19.02.2020', '18.02.2025', 'CASLIFT', 'CASLIFT,CAS 2C,CAS 4C,CAS6C', '/uploads/sertifikalar/CAR DOOR LOCKING-19022020-18022025-caslift-(caslift-cas 2c-cas 4c-cas6c).pdf'),
	(18, 6, 'NL17-400-1002-110-15', '28.02.2022', '28.02.2027', 'PROLIFT', 'PRL-C250-017', '/uploads/sertifikalar/CAR DOOR LOCKING-28022022-28022027-prolift-(prl-c250-017).pdf'),
	(19, 7, 'LDsqV02-1006-0018-21', '06.10.2021', '05.10.2024', 'DPS DOOR', 'DPS CDL', '/uploads/sertifikalar/CAR DOOR LOCKING-06102021-05102024-dps door-(dps cdl).pdf'),
	(20, 7, 'LDsqV02-0113-0072-25', '13.01.2025', '12.01.2028', 'DHALIFT', 'DHA-K', '/uploads/sertifikalar/CAR DOOR LOCKING-13012025-12012028-dhalift-(dha-k).pdf'),
	(22, 7, 'LDsqV02-0110-0071-25', '10.01.2025', '09.01.2028', 'MAM ASANSÖR', 'KN.TM.MAM.234.KSK.2', '/uploads/sertifikalar/CAR DOOR LOCKING-10012025-09012028-mam asansor-(kn.tm.mam.234.ksk.2).pdf'),
	(23, 12, 'I-63-22294/17/ZZ', '13.10.2017', '13.10.2022', 'EKOL ELEKTRONİK', 'ACR1000', '/uploads/sertifikalar/CAR DOOR LOCKING-13102017-13102022-ekol elektronik-(acr1000).pdf'),
	(24, 7, 'LDssqV02-1123-0037-22', '23.11.2022', '22.11.2025', 'EKOL', 'ACR 1000', '/uploads/sertifikalar/CAR DOOR LOCKING-23112022-22112025-ekol-(acr 1000).pdf'),
	(25, 7, 'LDsqV02-04-3-0003-20', '03.04.2020', '02.04.2023', 'DECO', 'D-KLT-02', '/uploads/sertifikalar/CAR DOOR LOCKING-03042020-02042023-deco-(d-klt-02).pdf'),
	(26, 7, 'LDsqV02-1012-0029-21', '24.04.2025', '12.10.2027', 'NAZAR', 'NZR 02', '/uploads/sertifikalar/CAR DOOR LOCKING-24042025-12102027-nazar-(nzr 02).pdf'),
	(27, 12, 'I-61-23312/17/ZZ', '25.08.2017', '-', 'CRIPPA', 'CRP 03,CRP04', '/uploads/sertifikalar/CAR DOOR LOCKING-25082017---crippa-(crp 03-crp04).pdf'),
	(28, 12, 'I-63-0169/18/ZZ/T', '14.10.2018', '-', 'KAF TEKNİK', 'VTC-T5', '/uploads/sertifikalar/CAR DOOR LOCKING-14102018---kaf teknik-(vtc-t5).pdf'),
	(29, 14, 'EU-DL 617', '09.07.2020', '-', 'WITTUR', 'AUGUSTA,AUGUSTA EVO', '/uploads/sertifikalar/CAR DOOR LOCKING-09072020---wittur-(augusta-augusta evo).pdf'),
	(30, 14, 'ATV 295/7', '06.08.2015', '-', 'WITTUR-SELCOM', 'HYDRA,SCORPION,HYDRA EVO,HYDRA PLUS', '/uploads/sertifikalar/CAR DOOR LOCKING-06082015---wittur-selcom-(hydra-scorpion-hydra evo).pdf'),
	(31, 7, 'LDsq08-0913-0164-22', '13.09.2022', '12.09.2027', 'DEAS', 'DEAS F', '/uploads/sertifikalar/CAR DOOR LOCKING-13092022-12092027-deas-(deas f).pdf'),
	(32, 7, 'LDsq02-0119-0058-24', '19.01.2024', '18.01.2027', 'KİPSAN', 'KİPDOOR KD-T2,KİPDOOR KD-T3,KİPDOOR KD-C1,KİPDOOR KD-C4', '/uploads/sertifikalar/CAR DOOR LOCKING-19012024-18012027-kipsan-(kipdoor kd-t2-kipdoor kd-t3-kipdoor kd-c1-kipdoor kd-c4).pdf'),
	(33, 7, 'LDsqV02-1213-0055-23', '13.12.2023', '12.12.2026', 'ASKAPISAN', 'ASKAP 02', '/uploads/sertifikalar/CAR DOOR LOCKING-13122023-12122026-askapisan-(askap 02).pdf'),
	(34, 2, '2195-LD-2105705', '26.02.2021', '25.02.2026', 'ENDDOOR', 'ENDK', '/uploads/sertifikalar/CAR DOOR LOCKING-26022021-25022026-enddoor-(endk).pdf'),
	(35, 2, 'A2315701', '06.06.2023', '05.06.2028', 'GRUPLİFT', 'GLİFT', '/uploads/sertifikalar/CAR DOOR LOCKING-06062023-05062028-gruplift-(glift).pdf'),
	(36, 12, 'I-61-22514/17/ZZ', '15.05.2017', '15.05.2023', 'ÖZBEŞLER', 'ÖBM-K01', '/uploads/sertifikalar/CAR DOOR LOCKING-15052017-15052023-ozbesler-(obm-k01).pdf'),
	(37, 2, 'AS-2316701', '16.05.2023', '15.06.2028', 'DEMAS', 'OKBKK1', '/uploads/sertifikalar/CAR DOOR LOCKING-16052023-15062028-demas-(okbkk1).pdf'),
	(38, 22, 'TÜV-A-AT-1-05-0133-FKTV-3', '01.01.2021', '31.12.2025', 'WITTUR', 'HYDRA 42C', '/uploads/sertifikalar/CAR DOOR LOCKING-01012021-31122025-wittur-(hydra 42c).pdf'),
	(39, 2, '2195-LD-2206806', '09.03.2022', '08.03.2027', 'WIADOOR ', '4K-DOOR', '/uploads/sertifikalar/CAR DOOR LOCKING-09032022-08032027-wiadoor-(4k-door).pdf'),
	(40, 6, 'NL12-400-1002-061-10', '10.12.2021', '10.12.2026', 'MERİH', 'KLT 004', '/uploads/sertifikalar/CAR DOOR LOCKING-10122021-10122026-merih-(klt 004).pdf'),
	(41, 2, 'AS-2309301', '03.04.2023', '02.04.2028', 'ARMIN LIFT', 'ARM001K', '/uploads/sertifikalar/CAR DOOR LOCKING-03042023-02042028-armin lift-(arm001k).pdf'),
	(42, 7, 'LDsqV02-1020-0035-22', '20.10.2022', '19.10.2025', 'VİTAL', 'VTO,VCO', '/uploads/sertifikalar/CAR DOOR LOCKING-20102022-19102025-vital-(vto-vco).pdf'),
	(43, 2, '2195-LD-2206806', '09.03.2022', '08.03.2027', 'WIADOOR', '4K-DOOR', '/uploads/sertifikalar/CAR DOOR LOCKING-09032022-08032027-wiadoor-(4k-door).pdf'),
	(44, 7, 'LDsq08-0305-0009-20', '05.03.2020', '04.03.2025', 'SRL', 'S-T2P,S-T3P,S-C2,S-C4', '/uploads/sertifikalar/CAR DOOR LOCKING-05032020-04032025-srl-(s-t2p-s-t3p-s-c2-s-c4).pdf'),
	(45, 7, 'LDsqV02-0228-0061-24', '28.02.2024', '27.02.2027', 'KEPİDOOR', 'KEPİ KB', '/uploads/sertifikalar/CAR DOOR LOCKING-28022024-27022027-kepidoor-(kepi kb).pdf'),
	(46, 7, 'ÖZBEŞLER', '09.09.2022', '08.09.2025', 'ÖZBEŞLER', 'ÖBM-K02', '/uploads/sertifikalar/CAR DOOR LOCKING-09092022-08092025-ozbesler-(obm-k02).pdf'),
	(47, 12, 'I-63-0168/18/ZZ/T', '17.10.2018', '-', 'ASİLLER', 'ASL-02', '/uploads/sertifikalar/CAR DOOR LOCKING-17102018---asiller-(asl-02).pdf'),
	(48, 7, 'LDsqV02-0304-0002-20', '04.03.2020', '03.03.2023', 'ONAYLIFT', 'ONY 2', '/uploads/sertifikalar/CAR DOOR LOCKING-04032020-03032023-onaylift-(ony 2).pdf'),
	(49, 7, 'LDsqV02-0802-0066-24', '02.08.2024', '01.08.2027', 'AH&MET', 'AHZ KB', '/uploads/sertifikalar/CAR DOOR LOCKING-02082024-01082027-ah&met-(ahz kb).pdf'),
	(50, 2, 'AS-2331301', '09.11.2023', '08.11.2028', 'DELTATEK', 'LKB02,LKB02A,LKB0F02', '/uploads/sertifikalar/CAR DOOR LOCKING-09112023-08112028-deltatek-(lkb02-lkb02a-lkb0f02).pdf'),
	(51, 7, 'LDsqV02-1211-0070-24', '11.12.2024', '10.12.2027', 'LIFTUP', 'LIFTUP LOCK', '/uploads/sertifikalar/CAR DOOR LOCKING-11122024-10122027-liftup-(liftup lock).pdf'),
	(52, 7, 'LDsqV02-0610-0026-22', '10/06/2022', '09/06/2025', 'UYGAR', 'CDRS50LCK02', '/uploads/sertifikalar/CAR DOOR LOCKING-10062022-09062025-uygar-(cdrs50lck02).pdf'),
	(53, 7, 'LDsqV02-0226-0074-25', '26.02.2025', '25.02.2028', 'NOBLEDOOR', 'ASL-02', '/uploads/sertifikalar/CAR DOOR LOCKING-26022025-25022028-asiller-(asl-02).pdf'),
	(54, 7, 'LDsqV02-0630-0079-25', '30.06.2025', '29.06.2028', 'PROCAB', 'PROCAB 02', '/uploads/sertifikalar/CAR DOOR LOCKING-30062025-29062028-procab-(procab 02).pdf'),
	(55, 7, 'LDsqV02-1201-0087-25', '01.12.2025', '30.11.2028', 'DECOSAN', 'POLİFTA L KB', '/uploads/sertifikalar/CAR DOOR LOCKING-01122025-30112028-decosan-(polifta l kb).pdf'),
	(56, 7, 'LDsqv02-1201-0086-25', '01.12.2025', '30.11.2028', 'DECOSAN', 'POLİFTA H KB', '/uploads/sertifikalar/CAR DOOR LOCKING-01122025-30112028-decosan-(polifta h kb).pdf'),
	(57, 7, 'LDsq08-0405-0066-21', '05.04.2021', '04.04.2026', 'ERT DOOR', 'ERT 01', '/uploads/sertifikalar/CAR DOOR LOCKING-05042021-04042026-ert door-(ert 01).pdf'),
	(58, 7, 'LDsq08_0521_0024_20', '28.05.2025', '20.05.2030', 'PERGEL', 'PRGL-2PT L/R, PRGL-3PT L/R, PRGL-2PM, PRGL-4PM, PRGL-6PM', '/uploads/sertifikalar/CAR DOOR LOCKING-28052025-20052030-pergel-(prgl-2pt l/r- prgl-3pt l/r- prgl-2pm- prgl-4pm- prgl-6pm).pdf'),
	(59, 7, 'LDsqV02_0213_0060_24', '13.02.2024', '12.02.2027', 'EMAY', 'EMAY KB', '/uploads/sertifikalar/CAR DOOR LOCKING-13022024-12022027-emay-(emay kb).pdf'),
	(60, 7, 'LDsq08-0410-0017-20', '10.04.2020', '09.04.2025', 'IDA', 'IDA002', '/uploads/sertifikalar/LANDING DOOR LOCKING-10042020-09042025-ida-(ida 001).pdf'),
	(61, 5, 'GTE-N-0101 / 25', '09.07.2025', '08.07.2030', 'NINGBO OULING ELEVATOR', 'JMS108, OMS100, OMS102', '/uploads/sertifikalar/CAR DOOR LOCKING-09072025-08072030-ningbo ouling elevator-(jms108- oms100- oms102).pdf'),
	(62, 6, 'NL16-400-1002-075-05', '24.10.2021', '-', 'FERMATOR', 'Basic+', '/uploads/sertifikalar/CAR DOOR LOCKING-24102021---fermator-(basic+).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
