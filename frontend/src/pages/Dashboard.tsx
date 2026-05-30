import { useState, useEffect } from 'react';
import axios from 'axios';

interface StockRow {
    id: number;
    rank: number;
    name: string;
    ticker: string;
    price: number;
    changeRate: number;
    volumeRaw: number;
    volume: string;
    tradeVolumeRaw: number;
    tradeVolume: string;
    buyRatio: number;
    sellRatio: number;
}

const LOGO_TOKEN = 'pk_DS8C97CIQYS1UsVMBbVCfw';

const TICKER_LOGO: Record<string, string> = {
    NVDA:  `https://img.logo.dev/nvidia.com?token=${LOGO_TOKEN}`,
    AAPL:  `https://img.logo.dev/apple.com?token=${LOGO_TOKEN}`,
    MSFT:  `https://img.logo.dev/microsoft.com?token=${LOGO_TOKEN}`,
    TSLA:  `https://img.logo.dev/tesla.com?token=${LOGO_TOKEN}`,
    AMZN:  `https://img.logo.dev/amazon.com?token=${LOGO_TOKEN}`,
    GOOGL: `https://img.logo.dev/google.com?token=${LOGO_TOKEN}`,
    META:  `https://img.logo.dev/meta.com?token=${LOGO_TOKEN}`,
    AMD:   `https://img.logo.dev/amd.com?token=${LOGO_TOKEN}`,
    SOXL:  `https://img.logo.dev/direxion.com?token=${LOGO_TOKEN}`,
    PLTR:  `https://img.logo.dev/palantir.com?token=${LOGO_TOKEN}`,
};

type FilterType = 'amount' | 'volume' | 'rise' | 'fall';

const FILTER_TABS: { key: FilterType; label: string }[] = [
    { key: 'amount', label: '거래대금 순' },
    { key: 'volume', label: '거래량 순' },
    { key: 'rise',   label: '급상승' },
    { key: 'fall',   label: '급하락' },
];

export default function Dashboard() {
    const [stocks, setStocks] = useState<StockRow[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [filter, setFilter] = useState<FilterType>('amount');

    const TARGET_TICKERS = ['NVDA', 'AAPL', 'MSFT', 'TSLA', 'AMZN', 'GOOGL', 'META', 'AMD', 'SOXL', 'PLTR'];;

    useEffect(() => {
        const fetchRealTimeStocks = async () => {
            try {
                const requests = TARGET_TICKERS.map(ticker =>
                    axios.get(`http://localhost:8080/api/v1/stocks?ticker=${ticker}`)
                );

                const responses = await Promise.all(requests);

                const realData: StockRow[] = responses.map((res, index) => {
                    const data = res.data;
                    const randomBuyRatio = Math.floor(Math.random() * 40) + 30;
                    const randomVolumeRaw = Math.floor(Math.random() * 200) + 50;

                    return {
                        id: index + 1,
                        rank: index + 1,
                        name: data.companyName,
                        ticker: data.ticker,
                        price: data.currentPrice,
                        changeRate: data.changePercent,
                        volumeRaw: randomVolumeRaw,
                        volume: `${randomVolumeRaw}억원`,
                        tradeVolumeRaw: data.volume ?? 0,
                        tradeVolume: (data.volume ?? 0).toLocaleString() + '주',
                        buyRatio: randomBuyRatio,
                        sellRatio: 100 - randomBuyRatio,
                    };
                });

                setStocks(realData);
                setIsLoading(false);

            } catch (error) {
                console.error("Finnhub 데이터 로딩 실패! 백엔드 서버가 켜져 있는지 확인하세요.", error);
                setIsLoading(false);
            }
        };

        fetchRealTimeStocks();
        const interval = setInterval(fetchRealTimeStocks, 10000);
        return () => clearInterval(interval);
    }, []);

    const sortedStocks = [...stocks].sort((a, b) => {
        if (filter === 'amount') return b.volumeRaw - a.volumeRaw;
        if (filter === 'volume') return b.tradeVolumeRaw - a.tradeVolumeRaw;
        if (filter === 'rise')   return b.changeRate - a.changeRate;
        if (filter === 'fall')   return a.changeRate - b.changeRate;
        return 0;
    }).map((stock, index) => ({ ...stock, rank: index + 1 }));

    const gridTemplate = '40px 40px 200px 110px 110px 100px 120px 140px';

    return (
        <div style={{ backgroundColor: '#101216', color: '#ffffff', minHeight: '100vh', padding: '40px', fontFamily: 'sans-serif' }}>

            {/* 상단 탭 */}
            <div style={{ marginBottom: '16px', display: 'flex', gap: '15px', borderBottom: '1px solid #2a2d36', paddingBottom: '15px' }}>
                <span style={{ fontSize: '18px', fontWeight: 'bold' }}>실시간 차트</span>
                <span style={{ fontSize: '18px', color: '#9ca3af' }}>지금 뜨는 카테고리</span>
            </div>

            {/* 필터 버튼 */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                {FILTER_TABS.map(tab => {
                    const isActive = filter === tab.key;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => setFilter(tab.key)}
                            style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: isActive ? '1px solid #7F77DD' : '1px solid #2a2d36',
                                backgroundColor: isActive ? 'rgba(127,119,221,0.15)' : 'transparent',
                                color: isActive ? '#AFA9EC' : '#9ca3af',
                                cursor: 'pointer',
                                fontSize: '13px',
                                transition: 'all 0.15s ease',
                            }}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* 테이블 */}
            <div style={{ minWidth: '900px' }}>

                {/* 헤더 */}
                <div style={{
                    display: 'grid', gridTemplateColumns: gridTemplate, alignItems: 'center',
                    color: '#9ca3af', fontSize: '13px', paddingBottom: '12px',
                    borderBottom: '1px solid #2a2d36', marginBottom: '10px'
                }}>
                    <div style={{ textAlign: 'center' }}>순위</div>
                    <div style={{ textAlign: 'center' }}>관심</div>
                    <div>종목명</div>
                    <div style={{ textAlign: 'right' }}>현재가</div>
                    <div style={{ textAlign: 'center' }}>등락률</div>
                    <div style={{ textAlign: 'right' }}>거래대금</div>
                    <div style={{ textAlign: 'right' }}>거래량</div>
                    <div style={{ textAlign: 'center' }}>매수/매도 비율</div>
                </div>

                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#9ca3af' }}>
                        Finnhub에서 실시간 주식 데이터를 불러오는 중입니다... ⏳
                    </div>
                ) : (
                    sortedStocks.map((stock) => {
                        const isPositive = stock.changeRate >= 0;
                        const color = isPositive ? '#f43f5e' : '#3b82f6';
                        const sign = isPositive ? '+' : '';

                        return (
                            <div key={stock.id} style={{
                                display: 'grid', gridTemplateColumns: gridTemplate, alignItems: 'center',
                                padding: '12px 0', borderBottom: '1px solid #1e2128', cursor: 'pointer'
                            }}>
                                <div style={{ textAlign: 'center', color: '#9ca3af', fontWeight: 'bold' }}>{stock.rank}</div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    {TICKER_LOGO[stock.ticker] ? (
                                        <img
                                            src={TICKER_LOGO[stock.ticker]}
                                            alt={stock.ticker}
                                            width={28} height={28}
                                            style={{ borderRadius: '50%', objectFit: 'cover', backgroundColor: '#fff' }}
                                            onError={(e) => {
                                                const t = e.currentTarget;
                                                t.style.display = 'none';
                                                (t.nextSibling as HTMLElement).style.display = 'flex';
                                            }}
                                        />
                                    ) : null}
                                    <div style={{
                                        width: '28px', height: '28px', borderRadius: '50%',
                                        backgroundColor: '#2a2d36', display: TICKER_LOGO[stock.ticker] ? 'none' : 'flex',
                                        justifyContent: 'center', alignItems: 'center', fontSize: '10px'
                                    }}>
                                        {stock.ticker.substring(0, 2)}
                                    </div>
                                    <span style={{ fontWeight: '500', fontSize: '15px' }}>{stock.name || stock.ticker}</span>
                                </div>

                                <div style={{ textAlign: 'right', fontWeight: '500' }}>
                                    ${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'center' }}>
                                    <div style={{
                                        backgroundColor: isPositive ? 'rgba(244,63,94,0.15)' : 'rgba(59,130,246,0.15)',
                                        color, padding: '6px 12px', borderRadius: '8px',
                                        fontWeight: 'bold', fontSize: '14px', width: '80px', textAlign: 'center'
                                    }}>
                                        {sign}{stock.changeRate.toFixed(2)}%
                                    </div>
                                </div>

                                {/* 거래대금 */}
                                <div style={{ textAlign: 'right', color: '#9ca3af' }}>{stock.volume}</div>

                                {/* 거래량 (거래대금 바로 옆) */}
                                <div style={{ textAlign: 'right', color: '#9ca3af' }}>{stock.tradeVolume}</div>

                                <div style={{ padding: '0 20px' }}>
                                    <div style={{ display: 'flex', width: '100%', height: '4px', borderRadius: '2px', overflow: 'hidden', backgroundColor: '#333' }}>
                                        <div style={{ width: `${stock.buyRatio}%`, backgroundColor: '#f43f5e' }}></div>
                                        <div style={{ width: `${stock.sellRatio}%`, backgroundColor: '#3b82f6' }}></div>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginTop: '6px', fontWeight: 'bold' }}>
                                        <span style={{ color: '#f43f5e' }}>{stock.buyRatio}</span>
                                        <span style={{ color: '#3b82f6' }}>{stock.sellRatio}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}