package demo

import "sarwa.local/market/internal/market"

type Catalog struct{}
type stock struct {
	market.Instrument
	price    string
	previous int
	closes   []int
}

var stocks = []stock{
	{market.Instrument{ID: "demo-atls", Symbol: "ATLS", Name: "Atlas Labs", Currency: "USD"}, "104.80", 10640, []int{10619, 10632, 10625, 10635, 10628, 10637, 10640}},
	{market.Instrument{ID: "demo-kite", Symbol: "KITE", Name: "Kite Systems", Currency: "USD"}, "218.92", 21855, []int{21876, 21882, 21851, 21853, 21861, 21850, 21855}},
	{market.Instrument{ID: "demo-nova", Symbol: "NOVA", Name: "Nova Energy", Currency: "USD"}, "72.18", 7159, []int{7118, 7124, 7140, 7133, 7162, 7163, 7159}},
	{market.Instrument{ID: "demo-pine", Symbol: "PINE", Name: "Pine Health", Currency: "USD"}, "39.06", 3828, []int{3808, 3810, 3805, 3823, 3821, 3833, 3828}},
	{market.Instrument{ID: "demo-mesa", Symbol: "MESA", Name: "Mesa Foods", Currency: "USD"}, "54.24", 5444, []int{5460, 5468, 5462, 5451, 5457, 5443, 5444}},
	{market.Instrument{ID: "demo-tide", Symbol: "TIDE", Name: "Tide Marine", Currency: "USD"}, "91.30", 9029, []int{8995, 9010, 9011, 9002, 9023, 9018, 9029}},
	{market.Instrument{ID: "demo-orbt", Symbol: "ORBT", Name: "Orbit Labs", Currency: "USD"}, "123.09", 12387, []int{12407, 12397, 12410, 12384, 12383, 12390, 12387}},
	{market.Instrument{ID: "demo-brix", Symbol: "BRIX", Name: "Brix Materials", Currency: "USD"}, "406.60", 40452, []int{40513, 40457, 40420, 40427, 40469, 40415, 40452}},
	{market.Instrument{ID: "demo-crux", Symbol: "CRUX", Name: "Crux Robotics", Currency: "USD"}, "120.20", 12049, []int{12049, 12040, 12044, 12049, 12044, 12062, 12049}},
	{market.Instrument{ID: "demo-dune", Symbol: "DUNE", Name: "Dune Logistics", Currency: "USD"}, "266.24", 27187, []int{27136, 27123, 27133, 27215, 27217, 27181, 27187}},
	{market.Instrument{ID: "demo-embr", Symbol: "EMBR", Name: "Ember Retail", Currency: "USD"}, "326.45", 32711, []int{32783, 32733, 32733, 32729, 32724, 32717, 32711}},
	{market.Instrument{ID: "demo-fern", Symbol: "FERN", Name: "Fern Biotech", Currency: "USD"}, "87.93", 8849, []int{8885, 8878, 8865, 8861, 8863, 8853, 8849}},
	{market.Instrument{ID: "demo-glad", Symbol: "GLAD", Name: "Glade Networks", Currency: "USD"}, "371.79", 37216, []int{37194, 37211, 37214, 37209, 37234, 37268, 37216}},
	{market.Instrument{ID: "demo-halo", Symbol: "HALO", Name: "Halo Aerospace", Currency: "USD"}, "42.13", 4254, []int{4253, 4248, 4246, 4245, 4243, 4249, 4254}},
	{market.Instrument{ID: "demo-iris", Symbol: "IRIS", Name: "Iris Optics", Currency: "USD"}, "112.67", 10877, []int{10869, 10868, 10867, 10852, 10879, 10884, 10877}},
	{market.Instrument{ID: "demo-juno", Symbol: "JUNO", Name: "Juno Payments", Currency: "USD"}, "282.18", 28546, []int{28711, 28626, 28653, 28598, 28567, 28558, 28546}},
	{market.Instrument{ID: "demo-koal", Symbol: "KOAL", Name: "Koala Games", Currency: "USD"}, "350.69", 35217, []int{35240, 35257, 35289, 35338, 35283, 35255, 35217}},
	{market.Instrument{ID: "demo-lynx", Symbol: "LYNX", Name: "Lynx Security", Currency: "USD"}, "36.28", 3691, []int{3679, 3672, 3678, 3685, 3685, 3691, 3691}},
	{market.Instrument{ID: "demo-moss", Symbol: "MOSS", Name: "Moss Water", Currency: "USD"}, "299.25", 29988, []int{30104, 30047, 30077, 30044, 30027, 29992, 29988}},
	{market.Instrument{ID: "demo-nimb", Symbol: "NIMB", Name: "Nimbus Cloud", Currency: "USD"}, "150.75", 14933, []int{14907, 14913, 14904, 14927, 14922, 14935, 14933}},
	{market.Instrument{ID: "demo-opal", Symbol: "OPAL", Name: "Opal Insurance", Currency: "USD"}, "373.09", 37112, []int{37062, 37023, 37101, 37070, 37082, 37121, 37112}},
	{market.Instrument{ID: "demo-quil", Symbol: "QUIL", Name: "Quill Software", Currency: "USD"}, "331.20", 32778, []int{32700, 32701, 32747, 32750, 32804, 32788, 32778}},
	{market.Instrument{ID: "demo-rivr", Symbol: "RIVR", Name: "River Rail", Currency: "USD"}, "352.64", 35839, []int{35878, 35867, 35818, 35838, 35842, 35873, 35839}},
	{market.Instrument{ID: "demo-luma", Symbol: "LUMA", Name: "Luma Solar International Corporation", Currency: "USD"}, "64.07", 6330, []int{}},
}

func (Catalog) Instruments() []market.Instrument {
	items := make([]market.Instrument, len(stocks))
	for i, s := range stocks {
		items[i] = s.Instrument
	}
	return items
}

func (Catalog) Previous(id string) int {
	for _, s := range stocks {
		if s.ID == id {
			return s.previous
		}
	}
	return 0
}

func (Catalog) Closes(id string) []int {
	for _, s := range stocks {
		if s.ID == id {
			return s.closes
		}
	}
	return nil
}
