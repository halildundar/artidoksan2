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

-- Dumping structure for table artidoksancert.durak-kapi-kilit
CREATE TABLE IF NOT EXISTS `durak-kapi-kilit` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `onay_kurum_id` int(11) NOT NULL,
  `cert_no` varchar(255) DEFAULT NULL,
  `cert_start_date` varchar(255) DEFAULT NULL,
  `cert_end_date` varchar(255) DEFAULT NULL,
  `marka` varchar(255) DEFAULT NULL,
  `tip` varchar(255) DEFAULT NULL,
  `cert_filepath` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=100 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci;

-- Dumping data for table artidoksancert.durak-kapi-kilit: ~80 rows (approximately)
INSERT INTO `durak-kapi-kilit` (`id`, `onay_kurum_id`, `cert_no`, `cert_start_date`, `cert_end_date`, `marka`, `tip`, `cert_filepath`) VALUES
	(5, 7, 'LDsq08-0429-0018-20', '29.04.2020', '28.04.2025', 'LIFTOR', 'LTL', '/uploads/sertifikalar/LANDING DOOR LOCKING-29042020-28042025-liftor-(ltl).pdf'),
	(7, 6, 'NL16-400-1002-075-09', '20.09.2021', '20.09.2026', 'Tecnolama S.A', ' Basic', '/uploads/sertifikalar/LANDING DOOR LOCKING-20092021-20092026-tecnolama s.a-(basic).pdf'),
	(8, 7, 'LDsq08-0910-0037-20', '10.09.2020', '09.09.2025', 'ALYANS', 'ALYO', '/uploads/sertifikalar/LANDING DOOR LOCKING-10092020-09092025-alyans-(alyo).pdf'),
	(9, 6, 'NL09-400-1002-061-04', '10.12.2021', '10.12.2026', 'MERİH', 'KLT 003', '/uploads/sertifikalar/LANDING DOOR LOCKING-10122021-10122026-merih-(klt 003).pdf'),
	(10, 7, 'LDsq08-1217-0100-21', '17.12.2021', '16.12.2026', 'ASPDOOR', 'PSA LCK 38', '/uploads/sertifikalar/LANDING DOOR LOCKING-17122021-16122026-aspdoor-(psa lck 38).pdf'),
	(11, 7, 'LDsq09-0419-0146-22', '19.04.2022', '18.04.2023', 'HÜRAS', 'H1,H2,H3,H4', '/uploads/sertifikalar/LANDING DOOR LOCKING-19042022-18042023-huras-(h1-h2-h3-h4).pdf'),
	(12, 7, 'LDsq08-0419-0246-24', '10.04.2024', '18.04.2029', 'VAKİT', 'VKT', '/uploads/sertifikalar/LANDING DOOR LOCKING-10042024-18042029-vakit-(vkt).pdf'),
	(13, 7, 'LDsq08-0605-0028-20', '05.06.2020', '04.06.2025', 'ATERYA', 'KT', '/uploads/sertifikalar/LANDING DOOR LOCKING-05062020-04062025-aterya-(kt).pdf'),
	(14, 7, 'LDsq08-0722-0148-22', '22.07.2022', '21.07.2027', 'ONURAS', 'QUATTRADOOR', '/uploads/sertifikalar/LANDING DOOR LOCKING-22072022-21072027-onuras-(quattradoor).pdf'),
	(15, 6, 'NL21-400-1002-060-RC01', '18.10.2021', '-', 'YÜKSELİŞ ASANSÖR', 'YKS15-LDL', '/uploads/sertifikalar/LANDING DOOR LOCKING-18102021---yukselis asansor-(yks15-ldl).pdf'),
	(16, 6, 'NL07-400-1002-034-04', '26.04.2021', '26.04.2026', 'CAN-LIFT', 'CL01M,CL01MD', '/uploads/sertifikalar/LANDING DOOR LOCKING-26042021-26042026-can-lift-(cl01m-cl01md).pdf'),
	(17, 6, 'NL07-400-1002-034-05', '26.04.2021', '26.04.2026', 'CAN-LIFT', 'CL05M,CL05MD', '/uploads/sertifikalar/LANDING DOOR LOCKING-26042021-26042026-can-lift-(cl05m-cl05md).pdf'),
	(18, 6, 'NL07-400-1002-034-06', '26.04.2021', '26.04.2026', 'CAN-LIFT', 'CL05-Mİ,CL0MİD', '/uploads/sertifikalar/LANDING DOOR LOCKING-26042021-26042026-can-lift-(cl05-mi-cl0mid).pdf'),
	(19, 6, 'NL09-400-1002-034-07', '26.04.2021', '26.04.2026', 'CAN-LIFT', 'CL06M', '/uploads/sertifikalar/LANDING DOOR LOCKING-26042021-26042026-can-lift-(cl06m).pdf'),
	(20, 2, '2195-LD-2225701', '14.09.2022', '13.09.2027', 'YENER-SAN', 'NİMET-BEREKET', '/uploads/sertifikalar/LANDING DOOR LOCKING-14092022-13092027-yener-san-(nimet-bereket).pdf'),
	(21, 7, 'LDsq08-0913-0164-22', '13.09.2022', '12.09.2027', 'DEAS', 'DEAS F', '/uploads/sertifikalar/LANDING DOOR LOCKING-13092022-12092027-deas-(deas f).pdf'),
	(22, 6, 'NL17-400-1002-040-14', '08.07.2022', '08.07.2027', 'HKS HAS ASANSÖR', 'HCDL10', '/uploads/sertifikalar/LANDING DOOR LOCKING-08072022-08072027-hks has asansor-(hcdl10).pdf'),
	(23, 6, 'NL10-400-1002-040-09', '04.11.2019', '04.11.2024', 'HKS HAS ASANSÖR', 'HLDL20', '/uploads/sertifikalar/LANDING DOOR LOCKING-04112019-04112024-hks has asansor-(hldl20).pdf'),
	(25, 6, 'NL12-400-1002-061-10', '10.12.2021', '10.12.2026', 'MERİH', 'KLT 004', '/uploads/sertifikalar/LANDING DOOR LOCKING-10122021-10122026-merih-(klt 004).pdf'),
	(26, 6, 'NL16-400-1002-061-16', '10.12.2021', '10.12.2026', 'MERİH', 'KLT 005', '/uploads/sertifikalar/LANDING DOOR LOCKING-10122021-10122026-merih-(klt 005).pdf'),
	(27, 7, 'LDsq08-0811.0150-22', '10.08.2022', '10.08.2027', 'MEKİSAN', 'XF20.XX.YY', '/uploads/sertifikalar/LANDING DOOR LOCKING-10082022-10082027-mekisan-(xf20.xx.yy).pdf'),
	(28, 6, 'NL16-400-1002-061-18', '12.02.2021', '16.12.2026', 'MERİH ASANSÖR', 'B-01', '/uploads/sertifikalar/LANDING DOOR LOCKING-12022021-16122026-merih asansor-(b-01).pdf'),
	(29, 7, 'LDsq08-0402-0065-21', '02.04.2021', '01.04.2026', 'BGM DOOR', 'BGM LCK01', '/uploads/sertifikalar/LANDING DOOR LOCKING-02042021-01042026-bgm door-(bgm lck01).pdf'),
	(30, 7, 'LDsq08-0219-0010-20', '19.02.2024', '18.02.2025', 'CASLIFT', 'CASLIFT,CAS 2C,CAS 4C,CAS6C', '/uploads/sertifikalar/LANDING DOOR LOCKING-19022024-18022025-caslift-(caslift-cas 2c-cas 4c-cas6c).p'),
	(31, 6, 'NL15-400-1002-110-10', '21.02.2022', '21.02.2027', 'PROLIFT', 'PRL-C150-015', '/uploads/sertifikalar/LANDING DOOR LOCKING-21022022-21022027-prolift-(prl-c150-015).pdf'),
	(33, 10, 'LF/KSA/A-C-0200/18', '02.03.2018', '-', 'SEM', 'SEM KAPI', '/uploads/sertifikalar/LANDING DOOR LOCKING-02032018---sem-(sem kapi).pdf'),
	(34, 7, 'LDsq08-0601-0026-20', '0o1.06.2020', '31.05.2025', 'DEMAS', 'OKKK-02', '/uploads/sertifikalar/LANDING DOOR LOCKING-0o1062020-31052025-demas-(okkk-02).pdf'),
	(36, 7, 'LDsq08-1006-0090-21', '06.10.2021', '05.10.2026', 'DPS DOOR', 'DPS', '/uploads/sertifikalar/LANDING DOOR LOCKING-06102021-05102026-dps door-(dps).pdf'),
	(37, 7, 'LDsq08-0926-0170-22', '26.09.2022', '25.09.2027', 'DPS DOOR', 'DPS Style', '/uploads/sertifikalar/LANDING DOOR LOCKING-26092022-25092027-dps door-(dps style).pdf'),
	(38, 7, 'LDsq08-0429-0130-22', '29.04.2022', '28.04.2027', 'NOBLEDOOR', 'ASL-01', '/uploads/sertifikalar/LANDING DOOR LOCKING-29042022-28042027-nobledoor-(asl-01).pdf'),
	(39, 7, 'LDsq08-1114-0267-24', '14.11.2024', '13.11.2029', 'DHALIFT', 'DHA-F', '/uploads/sertifikalar/LANDING DOOR LOCKING-14112024-13112029-dhalift-(dha-f).pdf'),
	(40, 7, 'LDsq08-0405-0066-21', '05.04.2021', '04.04.2026', 'ERT DOOR', 'ERT 01', '/uploads/sertifikalar/LANDING DOOR LOCKING-05042021-04042026-ert door-(ert 01).pdf'),
	(41, 7, 'LDsq08-0208-0055-21', '08.02.2021', '07.02.2026', 'MAM ASANSÖR', 'KT.TM.MAM.234.KLT.2-3', '/uploads/sertifikalar/LANDING DOOR LOCKING-08022021-07022026-mam asansor-(kt.tm.mam.234.klt.2-3).pdf'),
	(42, 2, '2195-LD-2112001', '30.04.2021', '29.04.2026', 'GÜNDOĞDU ASANSÖR', 'GND06', '/uploads/sertifikalar/LANDING DOOR LOCKING-30042021-29042026-gundogdu asansor-(gnd06).pdf'),
	(43, 7, 'LDsq08-0410-0017-20', '10.04.2020', '09.04.2025', 'IDA', 'IDA 001', '/uploads/sertifikalar/LANDING DOOR LOCKING-10042020-09042025-ida-(ida 001).pdf'),
	(44, 12, 'I-61--22293/18/ZZ', '02.05.2018', '02.05.2023', 'EKOL ELEKTRONİK', 'ACR1100', '/uploads/sertifikalar/LANDING DOOR LOCKING-02052018-02052023-ekol elektronik-(acr1100).pdf'),
	(45, 12, 'I-61-02150/19/ZZ', '07.10.2019', '07.10.2024', 'ACROLIFT', 'ACROL-L', '/uploads/sertifikalar/LANDING DOOR LOCKING-07102019-07102024-acrolift-(acrol-l).pdf'),
	(46, 7, 'LDsq08-0613-0206-23', '13.07.2023', '12.07.2028', 'ACROBAT', 'ACR 1100', '/uploads/sertifikalar/LANDING DOOR LOCKING-13072023-12072028-acrobat-(acr 1100).pdf'),
	(47, 7, 'LDsq08-0706-0208-23', '06.07.2023', '05.07.2028', 'DECODOOR', 'D-KLT-01', '/uploads/sertifikalar/LANDING DOOR LOCKING-06072023-05072028-decodoor-(d-klt-01).pdf'),
	(48, 7, 'LDsq08-0813-0084-21', '19.04.2024', '18.04.2029', 'NAZAR', 'NZR 01', '/uploads/sertifikalar/LANDING DOOR LOCKING-19042024-18042029-nazar-(nzr 01).pdf'),
	(49, 6, 'NL12-400-1002-088-04', '10.05.2023', '10.05.2028', 'CRIPPA', 'CRP 03,CRP 04', '/uploads/sertifikalar/LANDING DOOR LOCKING-10052023-10052028-crippa-(crp 03-crp 04).pdf'),
	(50, 7, 'LDsq08-0121-0054-21', '21.01.2021', '20.01.2026', 'KAF TEKNİK', 'VTEC', '/uploads/sertifikalar/LANDING DOOR LOCKING-21012021-20012026-kaf teknik-(vtec).pdf'),
	(51, 14, 'EU-DL 617', '09.07.2020', '-', 'WITTUR', 'AUGUSTA,AUGUSTA EVO', '/uploads/sertifikalar/LANDING DOOR LOCKING-09072020---wittur-(augusta-augusta evo).pdf'),
	(52, 14, 'ATV 295/7', '06.08.2015', '-', 'WITTUR-SELCOM', 'HYDRA,SCORPION,HYDRA EVO', '/uploads/sertifikalar/LANDING DOOR LOCKING-06082015---wittur-selcom-(hydra-scorpion-hydra evo).pdf'),
	(53, 7, 'LDsq08-0524-0073-21', '24.05.2021', '23.05.2026', 'KİPSAN', 'KİP KLT 01', '/uploads/sertifikalar/LANDING DOOR LOCKING-24052021-23052026-kipsan-(kip klt 01).pdf'),
	(54, 7, 'LDsq08-0731-0215-23', '31.07.2023', '30.07.2028', 'ASKAPISAN', 'ASKAP 01', '/uploads/sertifikalar/LANDING DOOR LOCKING-31072023-30072028-askapisan-(askap 01).pdf'),
	(55, 7, 'LDsq08-1208-0047-20', '09.12.2020', '07.12.2025', 'AH&MET', 'AHZ', '/uploads/sertifikalar/LANDING DOOR LOCKING-09122020-07122025-ah&met-(ahz).pdf'),
	(56, 7, 'LDsq08-0521-0024-20', '21.05.2020', '20.05.2025', 'PERGEL', 'PRGL', '/uploads/sertifikalar/LANDING DOOR LOCKING-21052020-20052025-pergel-(prgl).pdf'),
	(57, 2, '2195-LD-2105705', '26.02.2021', '25.02.2026', 'ENDDOOR', 'ENDKT-T2P-L,ENDK-T2P-R,ENDK-T3P-L,ENDK-T3P-R,ENDK-M2P', '/uploads/sertifikalar/LANDING DOOR LOCKING-26022021-25022026-enddoor-(endkt).pdf'),
	(58, 2, '2195-LD-1924801', '05.09.2019', '04.09.2024', 'GRUPLİFT', 'GLIFT', '/uploads/sertifikalar/LANDING DOOR LOCKING-05092019-04092024-glift-(tl-tr-c).pdf'),
	(59, 12, 'I-61-22514/17/ZZ', '15.05.2017', '15.05.2023', 'ÖZBEŞLER ASANSÖR', 'ÖBM-K01', '/uploads/sertifikalar/LANDING DOOR LOCKING-15052017-15052023-ozbesler asansor-(obm-k01).pdf'),
	(60, 2, '2195-LD-2206806', '09.03.2022', '08.03.2027', 'WIADOOR', '4K-DOOR', '/uploads/sertifikalar/LANDING DOOR LOCKING-09032022-08032027-wiadoor-(4k-door).pdf'),
	(65, 2, '2195LD-2304802', '17.02.2023', '16.02.2028', 'ARMIN LIFT', 'ARM 01', '/uploads/sertifikalar/LANDING DOOR LOCKING-17022023-16022028-armin lift-(arm 01).pdf'),
	(66, 7, 'LDsq08-0901-0161-22', '01.09.2022', '31.08.2027', 'VİTAL', 'VTK,VCK', '/uploads/sertifikalar/LANDING DOOR LOCKING-01092022-31082027-vital-(vtk-vck).pdf'),
	(67, 7, 'LDsq08-1117-0043-20', '17.11.2020', '16.11.2025', 'EMAY', 'EMAY', '/uploads/sertifikalar/LANDING DOOR LOCKING-17112020-16112025-emay-(emay).pdf'),
	(68, 7, 'LDsq08-0305-0009-20', '05.03.2020', '04.03.2025', 'SRL', 'S-T2P,S-T3P,S-C2,S-C4', '/uploads/sertifikalar/LANDING DOOR LOCKING-05032020-04032025-srl-(s-t2p-s-t3p-s-c2-s-c4).pdf'),
	(69, 7, 'LDsq08-1014-0039-20', '14.10.2020', '13.10.202', 'KEPİDOOR', 'KD', '/uploads/sertifikalar/LANDING DOOR LOCKING-14102020-1310202-kepidoor-(kd).pdf'),
	(70, 7, 'LDsq08-0318-0122-22', '18.03.2022', '17.03.2027', 'ÖZBEŞLER', 'ÖBM F01', '/uploads/sertifikalar/LANDING DOOR LOCKING-18032022-17032027-ozbesler-(obm f01).pdf'),
	(71, 7, 'LDsq08-0415-0126-22', '15.04.2022', '14.04.2027', 'ONAYLIFT', 'ONY-T01,ONY-2FL,ONY-2FR,ONY-3FL,ONY-3FR,ONY-2FC,ONY-4FC', '/uploads/sertifikalar/LANDING DOOR LOCKING-15042022-14042027-onaylift-(ony-2fl).pdf'),
	(72, 2, '2195-LD-2327901', '13.10.2023', '12.10.2028', 'DELTATEK', 'LK01', '/uploads/sertifikalar/LANDING DOOR LOCKING-13102023-12102028-deltatek-(lk01).pdf'),
	(73, 7, 'LDsq98-0822-0304-2', '22.08.202', '21.08.2030', 'MKL', 'MKL-F', '/uploads/sertifikalar/LANDING DOOR LOCKING-2208202-21082030-mkl-(mkl-f).pdf'),
	(74, 7, 'LDsq08-1211-0269-24', '11.12.2024', '10.12.2029', 'LIFTUP', 'LIFTUP LOCK', '/uploads/sertifikalar/LANDING DOOR LOCKING-11122024-10122029-liftup-(liftup lock).pdf'),
	(75, 7, 'LDsq08-1117-0225-23', '17.11.2023', '16.11.2028', 'WORLDDOOR', 'MSG F-10', '/uploads/sertifikalar/LANDING DOOR LOCKING-17112023-16112028-worlddoor-(msg f-10).pdf'),
	(76, 7, 'LDsq08-0603-0132-22', '03/06/2022', '03/06/2027', 'UYGAR', 'LDRS50LCK01', '/uploads/sertifikalar/LANDING DOOR LOCKING-03062022-03062027-uygar-(ldrs50lck01).pdf'),
	(77, 7, 'LDsq08-0429-0130-22', '29.04.2022', '28.04.2027', 'NOBLEDOOR', 'ASL-01', '/uploads/sertifikalar/LANDING DOOR LOCKING-29042022-28042027-nobledoor-(asl-01).pdf'),
	(78, 7, 'LDsq08-1010-0265-24', '10.10.2024', '09.10.2029', 'PROCAB', 'PROCAB01', '/uploads/sertifikalar/LANDING DOOR LOCKING-10102024-09102029-procab-(procab01).pdf'),
	(79, 7, 'LDsq08-1201-0311-25', '01.12.2025', '30.11.2030', 'POLİFTA', 'POLİFTA L 001', '/uploads/sertifikalar/LANDING DOOR LOCKING-01122025-30112030-polifta-(polifta l 001).pdf'),
	(80, 7, 'LDsq08_1227-0101-21', '27.12.2021', '26.12.2026', 'İBK', 'İBK', '/uploads/sertifikalar/LANDING DOOR LOCKING-27122021-26122026-sbk-(ibk).pdf'),
	(81, 7, '2195-LD-2206806', '09.03.2026', '08.03.2027', '4K-DOOR', 'L / R / C', '/uploads/sertifikalar/LANDING DOOR LOCKING-09032026-08032027-4k-door-(l / r / c).pdf'),
	(82, 14, 'ATV 530/1', '17/05/1999', '-', 'Tecnolama S.A', '40/10', '/uploads/sertifikalar/LANDING DOOR LOCKING-177051999---tecnolama s.a-(40/10).pdf'),
	(83, 14, 'ATV 483/3', '05/05/1999', '-', 'Tecnolama S.A.', '50/11', '/uploads/sertifikalar/LANDING DOOR LOCKING-05051999---tecnolama, s.a.-(atv 483/3).pdf'),
	(84, 7, 'LDsq08-0808-0302-25', '08.08.2023', '07.08.2030', 'YORMAZ', 'YK01, YK02', '/uploads/sertifikalar/LANDING DOOR LOCKING-08082023-07082030-yormaz-(yk01- yk02).pdf'),
	(85, 2, '2195-LD-2323702', '25.08.2023', '25.08.2025', 'VERALİFT', 'VERA 001', '/uploads/sertifikalar/LANDING DOOR LOCKING-25082023-25082025-veralift-(vera 001).pdf'),
	(87, 28, 'SCMB.0437', '24.08.2023', '23.08.2033', 'NINGBO OULING ELEVATOR', 'OMS103', '/uploads/sertifikalar/LANDING DOOR LOCKING-24082023-23082033-ningbo ouling elevator-(oms103).pdf'),
	(88, 28, 'SCMB.0438', '24/08/2023', '23/08/2033', 'NINGBO OULING ELEVATOR', 'OMS108', '/uploads/sertifikalar/LANDING DOOR LOCKING-24082023-23082033-ningbo ouling elevator-(oms108).pdf'),
	(89, 28, 'SCMB.0401', '24/08/2023', '23/08/2033', 'NINGBO OULING ELEVATOR', 'OMS201', '/uploads/sertifikalar/LANDING DOOR LOCKING-24082023-23082033-ningbo ouling elevator-(oms201).pdf'),
	(90, 10, 'LF/KSA/A-C-0093/16', '24.02.2017', '-', 'NINGBO OULING ELEVATOR', 'IL-32161,IL-32161-1', '/uploads/sertifikalar/LANDING DOOR LOCKING-24022017---ningbo ouling-(il-32161-il-32161-1).pdf'),
	(91, 28, 'SCMB.0400', '23.03.2023', '23.03.2033', 'NINGBO OULING ELEVATOR', 'IL-32161C,IL-32161-1C', '/uploads/sertifikalar/LANDING DOOR LOCKING-23032023-23032033-ningbo ouling elevator-(il-32161c).pdf'),
	(98, 7, 'LDsq08-0305-0008-20', '-', '-', 'ASVEDOOR', 'S-T2-L/R', '/uploads/sertifikalar/LANDING DOOR LOCKING-----asvedoor-(s-t2-l/r).pdf'),
	(99, 6, 'NL16-400-1002-075-05', '24.10.2021', '-', 'FERMATOR', 'Basic+', '/uploads/sertifikalar/LANDING DOOR LOCKING-24102021---fermator-(basic+).pdf');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
