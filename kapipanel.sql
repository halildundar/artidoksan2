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

-- Dumping structure for table artidoksancert.kapi-panel
CREATE TABLE IF NOT EXISTS `kapi-panel` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` int(11) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) DEFAULT NULL,
  `tip` varchar(6540) DEFAULT NULL,
  `belge_tur` varchar(255) DEFAULT NULL,
  `class` varchar(255) DEFAULT NULL,
  `cert_filepath` varchar(6540) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.kapi-panel: ~95 rows (approximately)
INSERT INTO `kapi-panel` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `belge_tur`, `class`, `cert_filepath`) VALUES
	(3, 7, '1754727', '-', '-', 'FERMATOR', 'BASIC+', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-----fermator-(basic+).pdf'),
	(4, 7, 'LDsqV03-0827-0023-20', '29.04.2020', '28.04.2025', 'LIFTOR', 'LTL', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-29042020-28042025-liftor-(ltl).pdf'),
	(5, 6, 'NL14-400-1002-061-12', '07-10-2021', '07-10-2026', 'MERİH', 'C-01 T2P', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-07-10-2021-07-10-2026-merih-(c-01 t2p).pdf'),
	(6, 7, 'LD04-1010-0039-17', '10.10.2017', '-', 'ALYANS', 'ALYO', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-10102017---alyans-(alyo).pdf'),
	(7, 7, 'LDsqV01-0412-0027-21', '12.04.2021', '-', 'ALYANS', 'ALYO', 'FIRE RESISTANCE', 'E120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-12042021---alyans-(alyo).pdf'),
	(8, 8, ' 18-IS-0338-TAT-25-COC-0133', '18.03.2025', '17.03.2026', 'MERİH', 'B-01-V 2 ', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-18032025-17032026-merih-(b-01-v 2).pdf'),
	(9, 2, 'LF-62203103', '31.01.2025', '-', 'MERİH', 'B01,C01', 'FIRE RESISTANCE', 'E 60, El 60, EW 60', '/uploads/sertifikalar/FIRE RESISTANCE-31012025---merih-(b01-c01).pdf'),
	(10, 7, 'LDsqV03-0606-0123-23', '06.06.2023', '-', 'ASPDOOR', 'PSA 2P', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-06062023---aspdoor-(psa 2p).pdf'),
	(11, 7, 'LDsqV01-0329-0023-21', '29.03.2021', '-', 'ASPDOOR', '2PANEL LANDING DOOR', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-29032021---aspdoor-(2panel landing door).pdf'),
	(12, 7, 'LD07-0617-0022-16.Rev01', '14.11.2022', '-', 'HÜRAS', '2 PANEL', 'FIRE RESISTANCE', 'E60', '/uploads/sertifikalar/FIRE RESISTANCE-14112022---huras-(2 panel).pdf'),
	(13, 7, 'LD04-1122-0056-19', '22.11.2019', '-', 'HÜRAS', '2 PANEL', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-22112019---huras-(2 panel).pdf'),
	(14, 7, 'LDsqV01-0313-0073-24', '13.03.2024', '-', 'VAKİT', 'VKT 2PT', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-13032024---vakit-(vkt 2pt).pdf'),
	(15, 7, 'LDsqV03-0322-0135-24', '22.03.2024', '-', 'ATERYA', 'YKS-KAV', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-22032024---aterya-(yks-kav).pdf'),
	(16, 7, 'LDsqV01-0602-0013-20', '02.06.2020', '-', 'ATERYA', '110KT', 'FIRE RESISTANCE', 'E120,EW30', '/uploads/sertifikalar/FIRE RESISTANCE-02062020---aterya-(110kt).pdf'),
	(17, 7, 'LDsqV03-0630-0170-25', '24.06.2025', '-', 'VAKİT', 'VKT', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-24062025---vakit-(vkt).pdf'),
	(18, 2, 'LF-61705201', '21.02.2017', '-', 'ONURAS', 'T2PN', 'FIRE RESISTANCE', 'E120,EW30', '/uploads/sertifikalar/FIRE RESISTANCE-21022017---onuras-(t2pn).pdf'),
	(19, 2, 'LF-61705201', '21.02.2021', '-', 'ONURAS', 'T2PN', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-21022021---onuras-(t2pn).pdf'),
	(20, 6, 'NL17-400-1002-060-04', '13.01.2017', '-', 'YÜKSELİŞ', 'YKS-15', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-13012017---yukselis-(yks-15).pdf'),
	(21, 6, 'NL17-400-1002-060-06', '13.01.2017', '-', 'YÜKSELİŞ', 'YKS-15', 'FIRE RESISTANCE', 'E120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-13012017---yukselis-(yks-15).pdf'),
	(22, 6, 'NL17-400-1002-060-09 rev.3', '27.07.2022', '27.07.2027', 'YÜKSELİŞ ASANSÖR', 'YKS15', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-27072022-27072027-yukselis asansor-(yks15).pdf'),
	(23, 7, 'LDsqV01-0825-0033-21', '-', '-', 'BGM DOOR', 'BGM DOOR', 'FIRE RESISTANCE', 'E120-EW60', '/uploads/sertifikalar/FIRE RESISTANCE-----bgm door-(bgm door).pdf'),
	(24, 7, 'LDsqV01-0825-0033-21', '-', '-', 'BGM DOOR', 'BGM DOOR', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-----bgm door-(bgm door).pdf'),
	(25, 11, 'EEA-1700-0032', '-', '-', 'CASLIFT', 'CASLIFT', 'FIRE RESISTANCE', 'E120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-----caslift-(caslift).pdf'),
	(26, 6, 'NL15-400-1002-110-09', '20.03.2020', '20.03.2025', 'PROLIFT', 'PRL01-C150', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-20032020-20032025-prolift-(prl01-c150).pdf'),
	(27, 6, 'NL20-400-1002-110-20', '23.11.2020', '23.11.2025', 'PROLIFT', 'PRL B-364 C150-015 SS', 'FIRE RESISTANCE', 'E120,EI120', '/uploads/sertifikalar/FIRE RESISTANCE-23112020-23112025-prolift-(prl b-364 c150-015 ss).pdf'),
	(28, 6, 'NL08-400-1002-11-01', '15.09..2017', '15.09.2022', 'PROLIFT', 'PRL C150-015 T2', 'FIRE RESISTANCE', 'E120,EI120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-15092017-15092022-prolift-(prl c150-015 t2).pdf'),
	(29, 2, 'LF-61609002', '30.03.2016', '-', 'SEM', 'SEM', 'FIRE RESISTANCE', 'E60 / EW60', '/uploads/sertifikalar/FIRE RESISTANCE-30032016---sem-(sem).pdf'),
	(30, 7, 'LDsqV01-1115-0037-21', '15.11.2021', '14.11.2026', 'DPS DOOR', '2PDPST-LR', 'FIRE RESISTANCE', 'E120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-15112021-14112026-dps door-(2pdpst-lr).pdf'),
	(31, 7, 'LDsqV03-1206-0130-23', '06.12.2023', '-', 'DPS DOOR', 'DPS DOOR', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-06122023---dps door-(dps door).pdf'),
	(32, 7, 'LDsqV03-1228-0072-21', '28.12.2021', '-', 'DHALIFT', 'DHA-C 2P', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-28122021---dhalift-(dha-c 2p).pdf'),
	(33, 7, 'LD07-0108-0060-19', '08.01.2019', '-', 'DHALIFT', 'DHALIFT', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-08012019---dhalift-(dhalift).pdf'),
	(34, 7, 'LDsqV03-0122-0156-25', '22.01.2025', '-', 'ERT DOOR', 'ERT 01', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-22012025---ert door-(ert 01).pdf'),
	(35, 7, 'LDsqV01-0315-0021-21', '15.03.2021', '-', 'IDA', 'IDA-EI160 001', 'FIRE RESISTANCE', 'E 60,TI 60,EW 60', '/uploads/sertifikalar/FIRE RESISTANCE-15032021---ida-(ida-ei160 001).pdf'),
	(36, 7, 'LDsqV01-0427-0057-22', '27.04.2022', '-', 'IDA', 'IDA-E120 001', 'FIRE RESISTANCE', 'E120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-27042022---ida-(ida-e120 001).pdf'),
	(37, 7, 'LD04-0618-0052-19', '21.10.2024', '-', 'MAM ASANSÖR', 'MAM-K', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-21102024---mam asansor-(mam-k).pdf'),
	(38, 7, 'LDsqV01-1227-0048-21', '27.12.2021', '-', 'MAM ASANSÖR', 'MAM.KT.TLS', 'FIRE RESISTANCE', 'E 120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-27122021---mam asansor-(mam.kt.tls).pdf'),
	(39, 19, '033569-TSEK-02-2', '07.03.2017', '07.03.2026', 'ACROBAT', 'ACR', 'FIRE RESISTANCE', 'E90', '/uploads/sertifikalar/FIRE RESISTANCE-07032017-07032026-acrobat-(acr).pdf'),
	(40, 7, 'LD07-1022-0059-18', '22.10.2018', '-', 'DECODOOR', 'DECODOOR', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-22102018---decodoor-(decodoor).pdf'),
	(41, 7, 'LD07-1022-0059-18', '22.10.2018', '-', 'DECODOOR', 'DECODOOR', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-22102018---decodoor-(decodoor).pdf'),
	(42, 7, 'LD07-0124-0061-19', '24.01.2019', '-', 'NAZAR', '1000x2000', 'FIRE RESISTANCE', 'E 60,EW 30', '/uploads/sertifikalar/FIRE RESISTANCE-24012019---nazar-(1000x2000).pdf'),
	(43, 7, 'LDsqV01-0330-0024-21', '30.03.2021', '29.06.2026', 'DEAS', '2 PANEL', 'FIRE RESISTANCE', 'E120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-30032021-29062026-deas-(2 panel).pdf'),
	(44, 6, 'NL09-400-1002-088-03', '06.10.2017', '06.10.2022', 'CRIPPA', 'CRP 03', 'FIRE RESISTANCE', 'E120,EI120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-06102017-06102022-crippa-(crp 03).pdf'),
	(45, 6, 'NL09-400-1002-088-02', '06.10.2017', '06.10.202', 'CRIPPA', 'CRP 04', 'FIRE RESISTANCE', 'E120,EI90,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-06102017-0610202-crippa-(crp 04).pdf'),
	(46, 8, '19IS1747TAT212090', '29.11.2021', '28.11.2022', 'CRIPPA', 'CRP 03', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-29112021-28112022-crippa-(crp 03).pdf'),
	(47, 8, '19IS1747TAT213089', '29.11.2021', '28.11.2022', 'CRIPPA', 'CRP 04', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-29112021-28112022-crippa-(crp 04).pdf'),
	(48, 7, 'LDsqV01-0812-0059-21', '12.08.2022', '-', 'KAF TEKNİK', 'VTEC', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-12082022---kaf teknik-(vtec).pdf'),
	(49, 7, 'LDsq08-0121-0054-21', '21.01.2021', '-', 'KAF TEKNİK', 'VTEC', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-21012021---kaf teknik-(vtec).pdf'),
	(50, 7, 'LDsqV01-0518-0029-21', '18.05.2021', '-', 'KİPSAN', '2 PANEL', 'FIRE RESISTANCE', 'E 60', '/uploads/sertifikalar/FIRE RESISTANCE-18052021---kipsan-(2 panel).pdf'),
	(51, 7, 'LDsqV03-0614-0138-24', '18.05.2021', '-', 'KİPSAN', 'KİP KLT 01', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-18052021---kipsan-(kip klt 01).pdf'),
	(52, 2, 'LF-60726601', '23.09.2022', '-', 'ENDDO0R', 'ENDDO0R', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-23092022---enddo0r-(enddo0r).pdf'),
	(53, 2, 'LF-60726601', '23.09.20222', '-', 'ENDDOOR', 'ENDDOOR', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-230920222---enddoor-(enddoor).pdf'),
	(54, 14, '-', '26.08.2010', '-', 'WITTUR', 'AUGUSTA,AUGUSTA EVO,HYDRA', 'FIRE RESISTANCE', 'E30,EW120', '/uploads/sertifikalar/FIRE RESISTANCE-26082010---wittur-(augusta-augusta evo-hydra).pdf'),
	(55, 14, '-', '26.08.2010', '-', 'WITTUR', 'AUGUSTA,AUGUSTA EVO,HYDRA', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-26082010---wittur-(augusta-augusta evo-hydra).pdf'),
	(56, 7, 'LDsqV01-0305-0007-20', '05.03.2020', '-', 'DEMAS', 'DEM-YNG-E', 'FIRE RESISTANCE', 'E120,EW60', '/uploads/sertifikalar/FIRE RESISTANCE-05032020---demas-(dem-yng-e).pdf'),
	(57, 7, 'LD04-1130-0042-18', '-', '-', 'DEMAS', 'DEMAS', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-----demas-(demas).pdf'),
	(58, 7, 'LDsqV01-0327-0067-23', '27.03.2023', '26.03.2028', 'ARMIN LIFT', 'ARM', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-27032023-26032028-armin lift-(arm).pdf'),
	(59, 7, 'LD07-0523-0043-17', '23.05.2017', '-', 'MEKİSAN', 'VEGA-GA.01.40.00', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-23052017---mekisan-(vega-ga.01.40.00).pdf'),
	(60, 7, 'LD07-0523-0046-17', '23.07.2017', '-', 'MEKİSAN', 'VEGA GA.11.40.00', 'FIRE RESISTANCE', 'E 120', '/uploads/sertifikalar/FIRE RESISTANCE-23072017---mekisan-(vega ga.11.40.00).pdf'),
	(62, 31, 'MEK.FO-138', '05.06.2017', '-', 'MEKİSAN', 'MEKİSAN', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-05062017---mekisan-(mekisan).pdf'),
	(63, 6, 'NL11-400-1002-096-05', '22.03.2011', '-', 'MEKİSAN', 'VONAK-S2Z', 'FIRE RESISTANCE', 'E 120 EW60', '/uploads/sertifikalar/FIRE RESISTANCE-22032011---mekisan-(vonak-s2z).pdf'),
	(64, 7, 'LD07-0223-0036-17', '23.02.2017', '-', 'VİTAL', 'VCK', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-23022017---vital-(vck).pdf'),
	(65, 7, 'LDsqV01-0612-0014-20', '12.06.2020', '-', 'VİTAL', 'VTK', 'FIRE RESISTANCE', 'E120 EW30', '/uploads/sertifikalar/FIRE RESISTANCE-12062020---vital-(vtk).pdf'),
	(66, 7, 'LDsqV03-0430-0007-20', '30.04.2020', '-', 'VİTAL', 'VTK,VCK', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-30042020---vital-(vtk-vck).pdf'),
	(67, 7, 'LDsqV03-0407-0165-25', '07.04.2025', '-', 'VİTAL', 'VTK-VCK,VTO-VCO', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-07042025---vital-(vtk-vck-vto-vco).pdf'),
	(68, 7, 'LDsqV03-1207-0112-22', '07.12.2022', '-', 'WIADOOR', '4k-WIA', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-07122022---wiadoor-(4k-wia).pdf'),
	(69, 7, 'LDsqV01-0527-0057-22', '27.05.2022', '-', 'WIADOOR', '4KWIA1', 'FIRE RESISTANCE', 'E 60,EW 60', '/uploads/sertifikalar/FIRE RESISTANCE-27052022---wiadoor-(4kwia1).pdf'),
	(70, 7, 'LD07-0401-0063-19', '01.04.2019', '-', 'SRL', 'SRL', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-01042019---srl-(srl).pdf'),
	(71, 7, 'LD07-0401-0063-19', '01.04.2019', '-', 'SRL', 'SRL', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-01042019---srl-(srl).pdf'),
	(72, 7, 'LDsqV03-1016-0026-20', '16.10.2020', '-', 'KEPİDOOR', 'KEPİ KD-T,KEPİ KD-M', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-16102020---kepidoor-(kepi kd-t-kepi kd-m).pdf'),
	(73, 7, 'LDsqV03-1016-0026-20', '16.10.2020', '-', 'KEPİDOOR', 'KEPİ KD-T,KEPİ KD-M', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-16102020---kepidoor-(kepi kd-t-kepi kd-m).pdf'),
	(74, 7, 'LD07-0318-0061-19', '18.03.2019', '-', 'ÖZBEŞLER', 'ÖBM-F2', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-18032019---ozbesler-(obm-f2).pdf'),
	(75, 7, 'LDsqV03-0412-0081-22', '12.04.2022', '-', 'ÖZBEŞLER', 'ÖBM K01/F2L,ÖBM K01/F2R', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-12042022---ozbesler-(obm k01/f2l-obm k01/f2r).pdf'),
	(76, 7, 'LD07-0109-0029-17', '09.01.2017', '-', 'ASİLLER', '800X200', 'FIRE RESISTANCE', 'E30,EW30', '/uploads/sertifikalar/FIRE RESISTANCE-09012017---asiller-(800x200).pdf'),
	(77, 7, 'LD07-0109-0030-17', '09.01.2017', '-', 'ASİLLER', '1000X2000', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-09012017---asiller-(1000x2000).pdf'),
	(78, 7, 'LDsqV03-0303-0004-20', '03.03.2020', '-', 'ONAYLIFT', 'ONAYLIFT', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-03032020---onaylift-(onaylift).pdf'),
	(79, 7, 'LD07-1019-0057-18', '19.10.2018', '-', 'ONAYLIFT', 'ONAYLIFT', 'FIRE RESISTANCE', 'E 120', '/uploads/sertifikalar/FIRE RESISTANCE-19102018---onaylift-(onaylift).pdf'),
	(80, 7, 'LDsqV01-1213-0043-21', '13.01.2021', '-', 'AHZ-MER 2K', 'AHZ-MER 2K', 'FIRE RESISTANCE', 'E120 EI90', '/uploads/sertifikalar/FIRE RESISTANCE-13012021---ahz-mer 2k-(ahz-mer 2k).pdf'),
	(81, 7, 'LDsqV01-1213-0045-21', '13.11.2021', '-', 'AHZ', 'T2K', 'FIRE RESISTANCE', 'E120 EI90', '/uploads/sertifikalar/FIRE RESISTANCE-13112021---ahz-(t2k).pdf'),
	(82, 7, 'LDsqV01-1213-0046-21', '13.11.2021', '-', 'AH&MET', 'AHZ', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-13112021---ah&met-(ahz).pdf'),
	(83, 19, '189850-TSEK-0201', '24.04.2025', '24.04.2026', 'LIFTUP', 'LIFTUP', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-24042025-24042026-liftup-(liftup).pdf'),
	(84, 33, 'LAB17-DS/330', '06/07/2023', '06/07/2026', 'UYGAR', 'S50', 'FIRE RESISTANCE', 'EI 120, E 120, EW 60', '/uploads/sertifikalar/FIRE RESISTANCE-06072023-06072026-uygar-(s50).pdf'),
	(85, 6, 'NL18-400-1002-261-03', '27.02.2018', '27.02.2023', 'UYGAR', 'LDR.S50,CDR.S50', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-27022018-27022023-uygar-(ldr.s50-cdr.s50).pdf'),
	(86, 7, 'LDsqV03-0325-0199-26', '25.03.2026', '24.03.2031', 'ASİLLER', 'ASL-01', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-25032026-24032031-asiller-(asl-01).pdf'),
	(87, 7, 'LD04-0626-0036-18', '26.06.2018', '26.06.2028', 'AK-KAR ASANSÖR OTOMASYON, PANO SANAYİ VE PAZ. TİC. LTD. ŞTİ', 'T2P', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-26062018-26062028-ak-kar asansor otomasyon, pano sanayi ve paz. tic. ltd. sti-(t2p).pdf'),
	(88, 7, 'LDsqV01_1025_0083_24 ', '25.10.2024', '25.10.2028', 'AK-KAR ASANSÖR OTOMASYON, PANO SANAYİ VE PAZ. TİC. LTD. ŞTİ', 'PRG M2P', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-25102024-25102028-ak-kar asansor otomasyon, pano sanayi ve paz. tic. ltd. sti-(prg m2p).pdf'),
	(89, 7, 'LDsqV01-1117-0038-21', '17.11.2021', '-', 'PROCAB', 'PROCAB-2T', 'FIRE RESISTANCE', 'E 120,EW 60', '/uploads/sertifikalar/FIRE RESISTANCE-17112021---procab-(procab-2t).pdf'),
	(90, 7, 'LDsqV01-1203-0096-25', '03.12.2025', '02.12.2028', 'POLİFTA', 'POLİFTA L 001', 'FIRE RESISTANCE', 'E120, EW 60', '/uploads/sertifikalar/FIRE RESISTANCE-03122025-02122028-polifta-(polifta l 001).pdf'),
	(91, 7, 'LDsqV03-0442-0081-22', '12.01.2026', '12.01.2030', 'DECOSAN', 'POLİFTA L 001', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-12012026-12012030-decosan-(polifta l 001).pdf'),
	(92, 7, 'LDsqV01-0518-0027-21', '21.05.2022', '-', 'ERT DOOR', '2 PANEL ', 'FIRE RESISTANCE', 'E 120', '/uploads/sertifikalar/FIRE RESISTANCE-21052022---ert door-(2 panel).pdf'),
	(93, 7, 'LDsqV01-0518-0027-21', '21.05.2022', '-', 'ERT DOOR', '2 PANEL ', 'FIRE RESISTANCE', 'E 120', '/uploads/sertifikalar/FIRE RESISTANCE-21052022---ert door-(2 panel).pdf'),
	(94, 7, 'LD04-1027-0028-17', '27.10.2017  ', '27.10.2027  ', 'EMAY', 'T2K-R/L, T3K-R/L, MER 2K, MER 4K', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-27102017  -27102027  -emay-(t2k-r/l- t3k-r/l- mer 2k- mer 4k).pdf'),
	(95, 2, 'LF-613612018', '27.10.2012', '27.10.2032  ', 'EMAY', 'T2K-R/L, T3K-R/L, MER 2K, MER 4K', 'FIRE RESISTANCE', 'E120/EW60', '/uploads/sertifikalar/FIRE RESISTANCE-27102012-27102032  -emay-(t2k-r/l- t3k-r/l- mer 2k- mer 4k).pdf'),
	(96, 2, 'LF--61722901', '17.08.2017', '17.08.2027', 'GNDLİFT', 'GNDLİFT', 'FIRE RESISTANCE', 'E30', '/uploads/sertifikalar/FIRE RESISTANCE-17082017-17082027-gndlift-(gndlift).pdf'),
	(97, 7, 'LD08-0401-0062-19', '01.04.2019', '-', 'ASVEDOOR', 'ASVEDOOR', 'FIRE RESISTANCE', 'E120', '/uploads/sertifikalar/FIRE RESISTANCE-01042019---asvedoor-(asvedoor).pdf'),
	(98, 7, 'LDsV03-0618-0013-20', '18.07.2020', '-', 'ASVEDOOR', 'ASVEDOOR', 'PENDULUM', '-', '/uploads/sertifikalar/PENDULUM-18072020---asvedoor-(asvedoor).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
