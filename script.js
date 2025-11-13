// ==========================
// Professional AI Trader Core
// ==========================
class ProfessionalTraderAI {
    constructor() {
        this.apiKey = '7e47aed16d534522a56be87f76f2029d';
        this.baseURL = 'https://api.twelvedata.com';
        this.timeframeSettings = {
            '1min':   { rsi: 9,  rsiOB: 70, rsiOS: 30, macdFast: 7,  macdSlow: 14, macdSignal: 5,  stochasticK: 7, stochasticD: 3, stochasticOB: 80, stochasticOS: 20 },
            '5min':   { rsi: 11, rsiOB: 70, rsiOS: 30, macdFast: 10, macdSlow: 20, macdSignal: 7,  stochasticK: 9, stochasticD: 4, stochasticOB: 80, stochasticOS: 20 },
            '10min':  { rsi: 12, rsiOB: 70, rsiOS: 30, macdFast: 11, macdSlow: 22, macdSignal: 8,  stochasticK: 10, stochasticD: 4, stochasticOB: 80, stochasticOS: 20 },
            '15min':  { rsi: 13, rsiOB: 70, rsiOS: 30, macdFast: 12, macdSlow: 24, macdSignal: 8,  stochasticK: 12, stochasticD: 5, stochasticOB: 80, stochasticOS: 20 },
            '30min':  { rsi: 14, rsiOB: 70, rsiOS: 30, macdFast: 12, macdSlow: 26, macdSignal: 9,  stochasticK: 14, stochasticD: 6, stochasticOB: 80, stochasticOS: 20 },
            '1h':     { rsi: 14, rsiOB: 70, rsiOS: 30, macdFast: 12, macdSlow: 26, macdSignal: 9,  stochasticK: 14, stochasticD: 6, stochasticOB: 80, stochasticOS: 20 }
        };
        this.currentData = null;
    }

    async analyzeMarket(pair, timeframe) {
        try {
            console.log(`بدء التحليل لـ ${pair} على الإطار ${timeframe}`);
            const data = await this.fetchRealTimeData(pair, timeframe);
            if (!data || !data.values || data.values.length === 0) {
                throw new Error('لا توجد بيانات كافية للتحليل');
            }
            console.log('تم جلب البيانات بنجاح:', data.values.length + ' شمعة');
            this.currentData = data.values;
            return this.professionalAnalysis(data.values, timeframe, pair);
        } catch (error) {
            console.error('خطأ في التحليل:', error);
            throw error;
        }
    }

    async fetchRealTimeData(pair, timeframe) {
        const symbol = this.formatSymbol(pair);
        
        // Use the timeframe directly since 5s is removed
        const apiTimeframe = timeframe;
        const outputSize = 50;
        
        const url = `${this.baseURL}/time_series?symbol=${symbol}&interval=${apiTimeframe}&outputsize=${outputSize}&apikey=${this.apiKey}`;
        console.log(`جلب البيانات من: ${url}`);
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`فشل في جلب البيانات: ${response.status}`);
            const data = await response.json();
            if (data.status === 'error') throw new Error(data.message || 'خطأ في API');
            if (!data.values || data.values.length === 0) throw new Error('لا توجد بيانات متاحة للزوج المحدد');
            
            return data;
        } catch (error) {
            console.error('خطأ في جلب البيانات:', error);
            throw new Error('فشل في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت ومفتاح API');
        }
    }

    formatSymbol(pair) {
        const symbolMap = {
            'EUR/USD': 'EUR/USD', 'AUD/CAD': 'AUD/CAD', 'AUD/CHF': 'AUD/CHF', 'AUD/JPY': 'AUD/JPY',
            'AUD/NZD': 'AUD/NZD', 'AUD/USD': 'AUD/USD', 'CAD/CHF': 'CAD/CHF', 'CAD/JPY': 'CAD/JPY',
            'CHF/JPY': 'CHF/JPY', 'EUR/CHF': 'EUR/CHF', 'EUR/GBP': 'EUR/GBP', 'EUR/JPY': 'EUR/JPY',
            'EUR/NZD': 'EUR/NZD', 'GBP/AUD': 'GBP/AUD', 'GBP/JPY': 'GBP/JPY', 'GBP/USD': 'GBP/USD',
            'USD/CAD': 'USD/CAD', 'USD/CHF': 'USD/CHF', 'USD/JPY': 'USD/JPY', 'USD/INR': 'USD/INR',
            'USD/IDR': 'USD/IDR', 'USD/BDT': 'USD/BDT', 'USD/BRL': 'USD/BRL', 'USD/MXN': 'USD/MXN',
            'EUR/RUB': 'EUR/RUB', 'XAU/USD': 'XAU/USD',
            'USD/COP': 'USD/COP', 'USD/PKR': 'USD/PKR', 'USD/EGP': 'USD/EGP', 'USD/ARS': 'USD/ARS',
            'BTC/USD': 'BTC/USD', 'SOL/USD': 'SOL/USD', 'BNB/USD': 'BNB/USD', 'TON/USD': 'TON/USD', 'ADA/USD': 'ADA/USD', 'ETH/USD': 'ETH/USD',
            'META': 'META', 'AAPL': 'AAPL', 'MSFT': 'MSFT', 'TSLA': 'TSLA', 'AMZN': 'AMZN', 'V': 'V', 'MCD': 'MCD'
        };
        if (!symbolMap[pair]) throw new Error(`الزوج ${pair} غير مدعوم`);
        return symbolMap[pair];
    }

    professionalAnalysis(candles, timeframe, pair) {
        const settings = this.timeframeSettings[timeframe];
        
        // For 5s timeframe, we need to adjust our analysis approach
        let recentCandles;
        if (timeframe === '5s') {
            // For 5s, we use just the most recent data point
            recentCandles = candles.slice(0, 1);
        } else {
            recentCandles = candles.slice(0, 50);
        }
        
        console.log(`تحليل ${recentCandles.length} شمعة لـ ${pair}`);

        const candleAnalysis = this.analyzeCandles(recentCandles);
        const rsi = this.calculateRSI(recentCandles, settings.rsi, settings.rsiOB, settings.rsiOS);
        const macd = this.calculateMACD(recentCandles, settings.macdFast, settings.macdSlow, settings.macdSignal);
        const stochastic = this.calculateStochastic(recentCandles, settings.stochasticK, settings.stochasticD, settings.stochasticOB, settings.stochasticOS);
        const supportResistance = this.analyzeSupportResistance(recentCandles);
        const liquidityAnalysis = this.analyzeLiquidity(recentCandles);
        const ema = this.calculateEMALines(recentCandles);

        return this.makeProfessionalDecision({
            candleAnalysis, rsi, macd, stochastic, supportResistance, liquidityAnalysis, ema, timeframe, pair
        });
    }

    analyzeCandles(candles) {
        let bullishCount = 0, bearishCount = 0, totalBodySize = 0, totalVolume = 0, totalWickSize = 0;
        let strongBullish = 0, strongBearish = 0; // For pinbars and strong reversal patterns
        
        candles.forEach((candle, index) => {
            const open = parseFloat(candle.open), close = parseFloat(candle.close), high = parseFloat(candle.high), low = parseFloat(candle.low), volume = parseFloat(candle.volume || 0);
            const bodySize = Math.abs(close - open);
            const candleRange = high - low;
            const upperWick = close > open ? high - close : high - open;
            const lowerWick = close > open ? open - low : close - low;
            
            totalBodySize += bodySize; 
            totalVolume += volume;
            totalWickSize += (upperWick + lowerWick);
            
            if (close > open) {
                bullishCount++;
                // Check for strong bullish reversal patterns (long lower wick, small body)
                if (lowerWick > bodySize * 2 && bodySize < candleRange * 0.3) strongBullish++;
            } else if (close < open) {
                bearishCount++;
                // Check for strong bearish reversal patterns (long upper wick, small body)
                if (upperWick > bodySize * 2 && bodySize < candleRange * 0.3) strongBearish++;
            }
        });
        
        const avgBodySize = totalBodySize / candles.length;
        const avgVolume = totalVolume / candles.length;
        const avgWickSize = totalWickSize / candles.length;
        const bullishRatio = bullishCount / candles.length;
        const bearishRatio = bearishCount / candles.length;
        const reversalSignal = strongBullish > strongBearish ? 'bullish' : strongBearish > strongBullish ? 'bearish' : 'neutral';
        
        return { 
            bullishRatio, 
            bearishRatio, 
            avgBodySize, 
            avgVolume, 
            avgWickSize,
            reversalSignal,
            strongBullish,
            strongBearish,
            strength: this.calculateStrength(bullishRatio, bearishRatio, avgBodySize) 
        };
    }

    calculateStrength(bullishRatio, bearishRatio, avgBodySize) {
        const ratioDifference = Math.abs(bullishRatio - bearishRatio);
        const bodySizeThreshold = 0.0002;
        if (ratioDifference > 0.3 && avgBodySize > bodySizeThreshold * 2) return 'strong';
        if (ratioDifference > 0.15 && avgBodySize > bodySizeThreshold) return 'moderate';
        return 'weak';
    }

    calculateRSI(candles, period, overbought=70, oversold=30) {
        if (candles.length < period + 1) return { value: 50, signal: 'neutral' };
        const closes = candles.map(c => parseFloat(c.close));
        let gains = 0, losses = 0;
        for (let i = 1; i <= period; i++) {
            const difference = closes[i] - closes[i - 1];
            if (difference >= 0) gains += difference; else losses -= difference;
        }
        const avgGain = gains / period, avgLoss = losses / period;
        if (avgLoss === 0) return { value: 100, signal: 'overbought' };
        const rs = avgGain / avgLoss, rsi = 100 - (100 / (1 + rs));
        let signal = 'neutral'; if (rsi > overbought) signal = 'overbought'; else if (rsi < oversold) signal = 'oversold';
        return { value: Math.round(rsi * 100) / 100, signal };
    }

    calculateMACD(candles, fastPeriod, slowPeriod, signalPeriod) {
        const closes = candles.map(c => parseFloat(c.close));
        if (closes.length < slowPeriod) return { macdLine: 0, signalLine: 0, histogram: 0, signal: 'neutral' };
        const fastEMA = this.calculateEMA(closes, fastPeriod);
        const slowEMA = this.calculateEMA(closes, slowPeriod);
        const macdLine = fastEMA[fastEMA.length - 1] - slowEMA[slowEMA.length - 1];
        const macdValues = [];
        for (let i = 0; i < Math.min(fastEMA.length, slowEMA.length); i++) macdValues.push(fastEMA[i] - slowEMA[i]);
        const signalLineValues = this.calculateEMA(macdValues.slice(-signalPeriod * 3), signalPeriod);
        const signalLine = signalLineValues[signalLineValues.length - 1] || 0;
        const histogram = macdLine - signalLine;
        let signal = 'neutral'; if (macdLine > signalLine && histogram > 0) signal = 'bullish'; else if (macdLine < signalLine && histogram < 0) signal = 'bearish';
        return { macdLine: Math.round(macdLine * 10000) / 10000, signalLine: Math.round(signalLine * 10000) / 10000, histogram: Math.round(histogram * 10000) / 10000, signal };
    }

    calculateEMA(data, period) {
        if (data.length === 0) return [];
        const k = 2 / (period + 1);
        let ema = [data[0]];
        for (let i = 1; i < data.length; i++) ema.push(data[i] * k + ema[i - 1] * (1 - k));
        return ema;
    }

    calculateStochastic(candles, kPeriod, dPeriod, overbought=80, oversold=20) {
        if (candles.length < kPeriod) return { k: 50, signal: 'neutral' };
        const recent = candles.slice(0, kPeriod);
        const currentClose = parseFloat(recent[0].close);
        const high = Math.max(...recent.map(c => parseFloat(c.high)));
        const low = Math.min(...recent.map(c => parseFloat(c.low)));
        if (high === low) return { k: 50, signal: 'neutral' };
        const k = ((currentClose - low) / (high - low)) * 100;
        let signal = 'neutral'; if (k > overbought) signal = 'overbought'; else if (k < oversold) signal = 'oversold';
        return { k: Math.round(k * 100) / 100, signal };
    }

    analyzeSupportResistance(candles) {
        const highs = candles.map(c => parseFloat(c.high));
        const lows = candles.map(c => parseFloat(c.low));
        const resistance = Math.max(...highs);
        const support = Math.min(...lows);
        const currentPrice = parseFloat(candles[0].close);
        const distanceToResistance = ((resistance - currentPrice) / currentPrice) * 100;
        const distanceToSupport = ((currentPrice - support) / currentPrice) * 100;
        return {
            resistance: Math.round(resistance * 10000) / 10000,
            support: Math.round(support * 10000) / 10000,
            currentPrice: Math.round(currentPrice * 10000) / 10000,
            distanceToResistance: Math.round(distanceToResistance * 100) / 100,
            distanceToSupport: Math.round(distanceToSupport * 100) / 100,
            strength: this.calculateSupportResistanceStrength(distanceToResistance, distanceToSupport)
        };
    }

    calculateSupportResistanceStrength(distRes, distSup) {
        const minDist = Math.min(distRes, distSup);
        if (minDist < 0.3) return 'strong';
        if (minDist < 0.8) return 'moderate';
        return 'weak';
    }

    analyzeLiquidity(candles) {
        const volumes = candles.map(c => parseFloat(c.volume || 1));
        const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
        const currentVolume = volumes[0];
        const volumeRatio = currentVolume / avgVolume;
        return {
            volumeRatio: Math.round(volumeRatio * 100) / 100,
            liquidity: volumeRatio > 1.5 ? 'high' : volumeRatio < 0.5 ? 'low' : 'normal'
        };
    }

    calculateEMALines(candles) {
        const closes = candles.map(c => parseFloat(c.close));
        // Calculate EMA 9 and EMA 20 for short-term analysis (5s timeframe)
        const ema9 = this.calculateEMA(closes, 9);
        const ema20 = this.calculateEMA(closes, 20);
        
        // Get the latest values
        const latestEma9 = ema9[ema9.length - 1] || 0;
        const latestEma20 = ema20[ema20.length - 1] || 0;
        
        // Determine trend direction
        let trend = 'neutral';
        if (latestEma9 > latestEma20) trend = 'bullish';
        else if (latestEma9 < latestEma20) trend = 'bearish';
        
        return {
            ema9: Math.round(latestEma9 * 10000) / 10000,
            ema20: Math.round(latestEma20 * 10000) / 10000,
            trend
        };
    }

    makeProfessionalDecision(analysis) {
        const { candleAnalysis, rsi, macd, stochastic, supportResistance, liquidityAnalysis, ema, timeframe, pair } = analysis;
        let score = 0;
        const reasons = [];

        // Add timeframe-specific analysis
        const timeframeInfo = {
            '1min': 'تحليل دقيق للسوق اللحظي',
            '5min': 'تحليل سلوك الشموع السريع والتغير اللحظي في الزخم',
            '10min': 'تحليل متوسط المدى مع دمج إشارات القوة والانعكاس',
            '15min': 'تحليل هيكلي لتوازن الاتجاه والمناطق السعرية',
            '30min': 'دراسة الاتجاهات العامة واكتشاف التحولات التدريجية في الزخم',
            '1h': 'تحليل الاتجاه الرئيسي ومناطق الانعكاس الكبرى'
        };

        // Timeframe-specific professional strategies
        switch(timeframe) {
            case '1min':
                // Precise market analysis strategy
                if (candleAnalysis.strength === 'strong') {
                    if (candleAnalysis.bullishRatio > 0.6) { score += 35; reasons.push('🔵 قوة شراء قوية في تشكيل الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.6) { score -= 35; reasons.push('🔴 ضغط بيع قوي في تشكيل الشموع'); }
                } else if (candleAnalysis.strength === 'moderate') {
                    if (candleAnalysis.bullishRatio > 0.55) { score += 20; reasons.push('🔵 إشارات شراء معتدلة في الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.55) { score -= 20; reasons.push('🔴 إشارات بيع معتدلة في الشموع'); }
                }
                
                // Enhanced candle analysis
                if (candleAnalysis.reversalSignal === 'bullish') { score += 15; reasons.push('🕯️ إشارة انعكاس صاعدة قوية'); }
                else if (candleAnalysis.reversalSignal === 'bearish') { score -= 15; reasons.push('🕯️ إشارة انعكاس هابطة قوية'); }
                
                if (rsi.signal === 'oversold') { score += 20; reasons.push(`🔄 RSI في منطقة ذروة البيع (${rsi.value})`); }
                else if (rsi.signal === 'overbought') { score -= 20; reasons.push(`🔄 RSI في منطقة ذروة الشراء (${rsi.value})`); }
                else reasons.push(`🔄 RSI في منطقة محايدة (${rsi.value})`);
                
                if (macd.signal === 'bullish') { score += 25; reasons.push('📈 MACD يؤكد الاتجاه الصاعد'); }
                else if (macd.signal === 'bearish') { score -= 25; reasons.push('📉 MACD يؤكد الاتجاه الهابط'); }
                else reasons.push('📊 MACD في حالة اتزان');
                
                if (stochastic.signal === 'oversold') { score += 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع (${stochastic.k})`); }
                else if (stochastic.signal === 'overbought') { score -= 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء (${stochastic.k})`); }
                
                if (liquidityAnalysis.liquidity === 'high') { score += 10; reasons.push('💧 سيولة عالية تدعم حركة السعر'); }
                else if (liquidityAnalysis.liquidity === 'low') { score -= 10; reasons.push('💧 سيولة منخفضة تشير إلى حذر السوق'); }
                
                if (ema && ema.trend === 'bullish') { score += 15; reasons.push(`📊 EMA 9(${ema.ema9}) > EMA 20(${ema.ema20}) يشير إلى اتجاه صاعد`); }
                else if (ema && ema.trend === 'bearish') { score -= 15; reasons.push(`📊 EMA 9(${ema.ema9}) < EMA 20(${ema.ema20}) يشير إلى اتجاه هابط`); }
                break;
                
            case '5min':
                // Short-term momentum and liquidity balance strategy
                if (candleAnalysis.strength === 'strong') {
                    if (candleAnalysis.bullishRatio > 0.6) { score += 30; reasons.push('🔵 قوة شراء قوية في تشكيل الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.6) { score -= 30; reasons.push('🔴 ضغط بيع قوي في تشكيل الشموع'); }
                } else if (candleAnalysis.strength === 'moderate') {
                    if (candleAnalysis.bullishRatio > 0.55) { score += 15; reasons.push('🔵 إشارات شراء معتدلة في الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.55) { score -= 15; reasons.push('🔴 إشارات بيع معتدلة في الشموع'); }
                }
                
                if (rsi.signal === 'oversold' && rsi.value < 30) { score += 20; reasons.push(`🔄 RSI في منطقة ذروة البيع القوية (${rsi.value})`); }
                else if (rsi.signal === 'overbought' && rsi.value > 70) { score -= 20; reasons.push(`🔄 RSI في منطقة ذروة الشراء القوية (${rsi.value})`); }
                
                if (macd.signal === 'bullish' && macd.histogram > 0) { score += 25; reasons.push('📈 MACD يؤكد الاتجاه الصاعد مع زخم إيجابي'); }
                else if (macd.signal === 'bearish' && macd.histogram < 0) { score -= 25; reasons.push('📉 MACD يؤكد الاتجاه الهابط مع زخم سلبي'); }
                
                if (stochastic.signal === 'oversold' && stochastic.k < 20) { score += 15; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع القوية (${stochastic.k})`); }
                else if (stochastic.signal === 'overbought' && stochastic.k > 80) { score -= 15; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء القوية (${stochastic.k})`); }
                
                if (supportResistance.strength === 'strong') {
                    if (supportResistance.distanceToSupport < 0.2) { score += 15; reasons.push('💰 قريب جداً من مستوى دعم قوي'); }
                    else if (supportResistance.distanceToResistance < 0.2) { score -= 15; reasons.push('💰 قريب جداً من مستوى مقاومة قوي'); }
                }
                break;
                
            case '10min':
                // Mid-term strategy with strength signal integration
                if (candleAnalysis.strength === 'strong') {
                    if (candleAnalysis.bullishRatio > 0.65) { score += 30; reasons.push('🔵 قوة شراء قوية جداً في تشكيل الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.65) { score -= 30; reasons.push('🔴 ضغط بيع قوي جداً في تشكيل الشموع'); }
                } else if (candleAnalysis.strength === 'moderate') {
                    if (candleAnalysis.bullishRatio > 0.55) { score += 15; reasons.push('🔵 إشارات شراء معتدلة في الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.55) { score -= 15; reasons.push('🔴 إشارات بيع معتدلة في الشموع'); }
                }
                
                if (rsi.signal === 'oversold' && rsi.value < 25) { score += 25; reasons.push(`🔄 RSI في منطقة ذروة البيع القوية (${rsi.value})`); }
                else if (rsi.signal === 'overbought' && rsi.value > 75) { score -= 25; reasons.push(`🔄 RSI في منطقة ذروة الشراء القوية (${rsi.value})`); }
                
                if (macd.signal === 'bullish' && macd.histogram > 0.0001) { score += 20; reasons.push('📈 MACD يؤكد الاتجاه الصاعد مع زخم قوي'); }
                else if (macd.signal === 'bearish' && macd.histogram < -0.0001) { score -= 20; reasons.push('📉 MACD يؤكد الاتجاه الهابط مع زخم قوي'); }
                
                if (stochastic.signal === 'oversold' && stochastic.k < 15) { score += 15; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع القوية (${stochastic.k})`); }
                else if (stochastic.signal === 'overbought' && stochastic.k > 85) { score -= 15; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء القوية (${stochastic.k})`); }
                
                if (liquidityAnalysis.liquidity === 'high') { score += 10; reasons.push('💧 سيولة عالية تدعم حركة السعر'); }
                else if (liquidityAnalysis.liquidity === 'low') { score -= 10; reasons.push('💧 سيولة منخفضة تشير إلى حذر السوق'); }
                
                if (supportResistance.strength === 'strong') {
                    if (supportResistance.distanceToSupport < 0.15) { score += 15; reasons.push('💰 قريب جداً من مستوى دعم قوي'); }
                    else if (supportResistance.distanceToResistance < 0.15) { score -= 15; reasons.push('💰 قريب جداً من مستوى مقاومة قوي'); }
                }
                break;
                
            case '15min':
            case '30min':
            case '1h':
                // Structural and trend analysis strategy
                if (candleAnalysis.strength === 'strong') {
                    if (candleAnalysis.bullishRatio > 0.7) { score += 35; reasons.push('🔵 قوة شراء قوية جداً في تشكيل الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.7) { score -= 35; reasons.push('🔴 ضغط بيع قوي جداً في تشكيل الشموع'); }
                } else if (candleAnalysis.strength === 'moderate') {
                    if (candleAnalysis.bullishRatio > 0.55) { score += 20; reasons.push('🔵 إشارات شراء معتدلة في الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.55) { score -= 20; reasons.push('🔴 إشارات بيع معتدلة في الشموع'); }
                } else {
                    if (candleAnalysis.bullishRatio > 0.52) { score += 10; reasons.push('🔵 إشارات شراء خفيفة في الشموع'); }
                    else if (candleAnalysis.bearishRatio > 0.52) { score -= 10; reasons.push('🔴 إشارات بيع خفيفة في الشموع'); }
                }
                
                if (rsi.signal === 'oversold' && rsi.value < 20) { score += 30; reasons.push(`🔄 RSI في منطقة ذروة البيع القوية (${rsi.value})`); }
                else if (rsi.signal === 'overbought' && rsi.value > 80) { score -= 30; reasons.push(`🔄 RSI في منطقة ذروة الشراء القوية (${rsi.value})`); }
                else if (rsi.signal === 'oversold') { score += 15; reasons.push(`🔄 RSI في منطقة ذروة البيع (${rsi.value})`); }
                else if (rsi.signal === 'overbought') { score -= 15; reasons.push(`🔄 RSI في منطقة ذروة الشراء (${rsi.value})`); }
                
                if (macd.signal === 'bullish' && macd.histogram > 0.0002) { score += 25; reasons.push('📈 MACD يؤكد الاتجاه الصاعد مع زخم قوي'); }
                else if (macd.signal === 'bearish' && macd.histogram < -0.0002) { score -= 25; reasons.push('📉 MACD يؤكد الاتجاه الهابط مع زخم قوي'); }
                else if (macd.signal === 'bullish') { score += 15; reasons.push('📈 MACD يؤكد الاتجاه الصاعد'); }
                else if (macd.signal === 'bearish') { score -= 15; reasons.push('📉 MACD يؤكد الاتجاه الهابط'); }
                
                if (stochastic.signal === 'oversold' && stochastic.k < 10) { score += 20; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع القوية (${stochastic.k})`); }
                else if (stochastic.signal === 'overbought' && stochastic.k > 90) { score -= 20; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء القوية (${stochastic.k})`); }
                else if (stochastic.signal === 'oversold') { score += 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع (${stochastic.k})`); }
                else if (stochastic.signal === 'overbought') { score -= 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء (${stochastic.k})`); }
                
                if (liquidityAnalysis.liquidity === 'high') { score += 15; reasons.push('💧 سيولة عالية تدعم حركة السعر'); }
                else if (liquidityAnalysis.liquidity === 'low') { score -= 15; reasons.push('💧 سيولة منخفضة تشير إلى حذر السوق'); }
                
                if (supportResistance.strength === 'strong') {
                    if (supportResistance.distanceToSupport < 0.1) { score += 20; reasons.push('💰 قريب جداً من مستوى دعم قوي'); }
                    else if (supportResistance.distanceToResistance < 0.1) { score -= 20; reasons.push('💰 قريب جداً من مستوى مقاومة قوي'); }
                    else { score += 10; reasons.push('💰 قريب من مستويات دعم/مقاومة قوية'); }
                }
                
                if (ema && ema.trend === 'bullish') { score += 15; reasons.push(`📊 اتجاه صاعد (EMA)`); }
                else if (ema && ema.trend === 'bearish') { score -= 15; reasons.push(`📊 اتجاه هابط (EMA)`); }
                break;
                
            default:
                // Default strategy for any other timeframe
                if (rsi.signal === 'oversold') { score += 20; reasons.push(`🔄 RSI في منطقة ذروة البيع (${rsi.value})`); }
                else if (rsi.signal === 'overbought') { score -= 20; reasons.push(`🔄 RSI في منطقة ذروة الشراء (${rsi.value})`); }
                
                if (macd.signal === 'bullish') { score += 25; reasons.push('📈 MACD يؤكد الاتجاه الصاعد'); }
                else if (macd.signal === 'bearish') { score -= 25; reasons.push('📉 MACD يؤكد الاتجاه الهابط'); }
                
                if (stochastic.signal === 'oversold') { score += 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع (${stochastic.k})`); }
                else if (stochastic.signal === 'overbought') { score -= 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء (${stochastic.k})`); }
        }

        let recommendation, confidence, className;
        if (score >= 25) {
            recommendation = 'شراء 🔵'; className = 'buy'; confidence = Math.min(95, 55 + Math.abs(score));
            reasons.unshift(`🎯 تحليل متعمق يشير إلى فرصة شراء قوية (${timeframeInfo[timeframe]})`);
        } else if (score <= -25) {
            recommendation = 'بيع 🔴'; className = 'sell'; confidence = Math.min(95, 55 + Math.abs(score));
            reasons.unshift(`🎯 تحليل متعمق يشير إلى فرصة بيع قوية (${timeframeInfo[timeframe]})`);
        } else {
            // Instead of wait, we'll provide the closest recommendation with lower confidence
            if (score >= 0) {
                recommendation = 'شراء 🔵'; className = 'buy'; confidence = Math.max(10, 30 - Math.abs(score));
                reasons.unshift(`🎯 تحليل متعمق يشير إلى فرصة شراء محتملة (${timeframeInfo[timeframe]})`);
            } else {
                recommendation = 'بيع 🔴'; className = 'sell'; confidence = Math.max(10, 30 - Math.abs(score));
                reasons.unshift(`🎯 تحليل متعمق يشير إلى فرصة بيع محتملة (${timeframeInfo[timeframe]})`);
            }
        }

        return {
            recommendation, confidence: Math.round(confidence), className, reasons,
            timestamp: new Date().toLocaleString('ar-EG'), pair, timeframe, currentPrice: supportResistance.currentPrice,
            details: {
                price: supportResistance.currentPrice, candleStrength: candleAnalysis.strength,
                rsiValue: rsi.value, macdSignal: macd.signal, stochasticValue: stochastic.k,
                supportResistanceStrength: supportResistance.strength, liquidity: liquidityAnalysis.liquidity,
                emaTrend: ema ? ema.trend : 'N/A'
            }
        };
    }

    async testAPI() {
        try {
            const testUrl = `${this.baseURL}/time_series?symbol=EUR/USD&interval=1min&outputsize=1&apikey=${this.apiKey}`;
            const response = await fetch(testUrl);
            const data = await response.json();
            return data.status !== 'error';
        } catch (error) {
            return false;
        }
    }

    createPriceChart(canvasId, candles, pair) {
        const chartElement = document.getElementById('priceChart');
        if (!chartElement) return;
        
        // Clear previous chart
        chartElement.innerHTML = '';
        
        // Create canvas
        const canvas = document.createElement('canvas');
        canvas.width = chartElement.offsetWidth || 400;
        canvas.height = chartElement.offsetHeight || 300;
        canvas.id = 'priceCanvas';
        chartElement.appendChild(canvas);
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        // Check if we have data
        if (!candles || candles.length < 1) {
            this.showChartPlaceholder(ctx, width, height, 'لا توجد بيانات كافية للرسم البياني');
            return;
        }
        
        try {
            // Extract price data
            const prices = candles.map(c => parseFloat(c.close)).filter(p => !isNaN(p));
            if (prices.length < 1) {
                this.showChartPlaceholder(ctx, width, height, 'بيانات الأسعار غير صحيحة');
                return;
            }
            
            // Reverse prices to show chronological order (oldest first)
            const chartPrices = [...prices].reverse();
            
            const maxPrice = Math.max(...chartPrices);
            const minPrice = Math.min(...chartPrices);
            const priceRange = maxPrice - minPrice;
            
            // Calculate price change
            const firstPrice = chartPrices[0];
            const lastPrice = chartPrices[chartPrices.length - 1];
            const priceChange = firstPrice !== 0 ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0;
            
            // Update chart info
            this.updateChartInfo(pair, priceChange, minPrice, maxPrice);
            
            // Chart dimensions
            const padding = 40;
            const chartWidth = width - 2 * padding;
            const chartHeight = height - 2 * padding;
            
            // Draw background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(0, 0, width, height);
            
            // Draw grid lines
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            
            // Horizontal grid lines and price labels
            for (let i = 0; i <= 5; i++) {
                const y = padding + (i * chartHeight / 5);
                ctx.beginPath();
                ctx.moveTo(padding, y);
                ctx.lineTo(width - padding, y);
                ctx.stroke();
                
                const price = maxPrice - (i * priceRange / 5);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.font = '12px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(price.toFixed(4), 5, y + 4);
            }
            
            // Vertical grid lines
            const timePoints = Math.min(5, chartPrices.length - 1);
            for (let i = 0; i <= timePoints; i++) {
                const x = padding + (i * chartWidth / timePoints);
                ctx.beginPath();
                ctx.moveTo(x, padding);
                ctx.lineTo(x, height - padding);
                ctx.stroke();
            }
            
            // Draw price line
            ctx.beginPath();
            ctx.strokeStyle = priceChange >= 0 ? '#10b981' : '#ef4444';
            ctx.lineWidth = 3;
            ctx.lineJoin = 'round';
            
            for (let i = 0; i < chartPrices.length; i++) {
                const x = padding + (i * chartWidth / (chartPrices.length - 1));
                const y = padding + chartHeight - ((chartPrices[i] - minPrice) / priceRange * chartHeight);
                
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            
            ctx.stroke();
            
            // Draw gradient fill under line
            const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
            gradient.addColorStop(0, priceChange >= 0 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.beginPath();
            ctx.moveTo(padding, padding + chartHeight);
            
            for (let i = 0; i < chartPrices.length; i++) {
                const x = padding + (i * chartWidth / (chartPrices.length - 1));
                const y = padding + chartHeight - ((chartPrices[i] - minPrice) / priceRange * chartHeight);
                ctx.lineTo(x, y);
            }
            
            ctx.lineTo(width - padding, padding + chartHeight);
            ctx.closePath();
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Draw data points
            ctx.fillStyle = priceChange >= 0 ? '#10b981' : '#ef4444';
            
            // Draw start, middle and end points
            const pointIndices = [
                0, 
                Math.floor(chartPrices.length / 2), 
                chartPrices.length - 1
            ];
            
            pointIndices.forEach(i => {
                if (i < chartPrices.length) {
                    const x = padding + (i * chartWidth / (chartPrices.length - 1));
                    const y = padding + chartHeight - ((chartPrices[i] - minPrice) / priceRange * chartHeight);
                    
                    // Draw point
                    ctx.beginPath();
                    ctx.arc(x, y, 4, 0, 2 * Math.PI);
                    ctx.fill();
                    
                    // Draw price label
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                    ctx.font = '11px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText(chartPrices[i].toFixed(4), x, y - 10);
                    ctx.fillStyle = priceChange >= 0 ? '#10b981' : '#ef4444';
                }
            });
            
        } catch (error) {
            console.error('خطأ في رسم البياني:', error);
            this.showChartPlaceholder(ctx, width, height, 'خطأ في عرض الرسم البياني');
        }
    }

    updateChartInfo(pair, priceChange, minPrice, maxPrice) {
        try {
            const chartTitle = document.getElementById('chartTitle');
            const priceChangeElement = document.getElementById('priceChange');
            const priceRangeElement = document.getElementById('priceRange');
            if (chartTitle) chartTitle.textContent = `الرسم البياني - ${pair}`;
            if (priceChangeElement) {
                priceChangeElement.innerHTML = `التغير: <span class="price-change ${priceChange >= 0 ? 'price-up' : 'price-down'}">${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%</span>`;
            }
            if (priceRangeElement) {
                priceRangeElement.textContent = `النطاق: ${minPrice.toFixed(4)} - ${maxPrice.toFixed(4)}`;
            }
        } catch (error) {
            console.error('خطأ في تحديث معلومات الرسم البياني:', error);
        }
    }

    showChartPlaceholder(ctx, width, height, message) {
        // Draw background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, width, height);
        
        // Draw border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, width, height);
        
        // Draw message
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(message, width / 2, height / 2);
    }
}

// ==========================
// UI Controller
// ==========================
document.addEventListener('DOMContentLoaded', async function() {
    const traderAI = new ProfessionalTraderAI();
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingElement = document.getElementById('loading');
    const resultElement = document.getElementById('analysisResult');
    const chartContainer = document.getElementById('chartContainer');
    const apiKeyInput = document.getElementById('apiKey');
    const saveApiBtn = document.getElementById('saveApiBtn');
    const apiTimestamp = document.getElementById('apiTime');
    const apiStatus = document.getElementById('apiStatus');
    const currencyPairSelect = document.getElementById('currencyPair');
    const timeFrameSelect = document.getElementById('timeFrame');

    function hideRecommendation() {
        resultElement.innerHTML = `
            <p>اختر زوج العملة والإطار الزمني ثم اضغط على "ابدأ التحليل الذكي"</p>
            <p style="font-size: 0.9rem; opacity: 0.7; margin-top: 10px;">
                يتم التحليل باستخدام بيانات حقيقية من Twelve Data API
            </p>
        `;
        chartContainer.classList.add('hidden');
    }

    currencyPairSelect.addEventListener('change', hideRecommendation);
    timeFrameSelect.addEventListener('change', hideRecommendation);

    async function testConnection() {
        apiStatus.innerHTML = '🔄 جاري التحقق من اتصال API...';
        const isConnected = await traderAI.testAPI();
        if (isConnected) {
            apiStatus.innerHTML = '✅ اتصال API نشط وجاهز للعمل';
            apiStatus.style.color = 'var(--success)';
        } else {
            apiStatus.innerHTML = '❌ مشكلة في اتصال API - يرجى التحقق من المفتاح';
            apiStatus.style.color = 'var(--danger)';
        }
    }

    await testConnection();
    apiTimestamp.textContent = new Date().toLocaleString('ar-EG');

    analyzeBtn.addEventListener('click', async function() {
        const pair = currencyPairSelect.value;
        const timeframe = timeFrameSelect.value;
        analyzeBtn.disabled = true;
        loadingElement.style.display = 'block';
        resultElement.style.display = 'none';
        chartContainer.classList.add('hidden');

        try {
            const analysis = await traderAI.analyzeMarket(pair, timeframe);
            displayAnalysisResult(analysis);
            if (traderAI.currentData && analysis.currentPrice) {
                traderAI.createPriceChart('priceChart', traderAI.currentData, pair);
                chartContainer.classList.remove('hidden');
            }
        } catch (error) {
            console.error('خطأ في التحليل:', error);
            resultElement.innerHTML = `
                <div class="error-message">
                    <h3>❌ خطأ في التحليل</h3>
                    <p>${error.message}</p>
                    <p style="font-size: 0.9rem; margin-top: 10px;">
                        يرجى التأكد من:
                        <br>• صحة مفتاح API
                        <br>• أن الزوج مدعوم في Twelve Data
                        <br>• توفر البيانات للزوج المحدد
                        <br>• اتصال الإنترنت يعمل بشكل صحيح
                    </p>
                    <p style="font-size: 0.8rem; margin-top: 15px; color: #aaa;">
                        ملاحظة: تحليل 5 ثواني يستخدم بيانات دقيقة واحدة مع استراتيجية خاصة
                    </p>
                </div>
            `;
            resultElement.style.display = 'block';
        } finally {
            analyzeBtn.disabled = false;
            loadingElement.style.display = 'none';
        }
    });

    saveApiBtn.addEventListener('click', async function() {
        const newApiKey = apiKeyInput.value.trim();
        if (newApiKey) {
            traderAI.apiKey = newApiKey;
            apiTimestamp.textContent = new Date().toLocaleString('ar-EG');
            saveApiBtn.textContent = '✓ جاري الاختبار...';
            saveApiBtn.style.background = 'var(--warning)';
            await testConnection();
            setTimeout(() => {
                saveApiBtn.textContent = 'حفظ المفتاح';
                saveApiBtn.style.background = '';
            }, 2000);
        }
    });

    function displayAnalysisResult(analysis) {
        resultElement.innerHTML = `
            <div class="recommendation ${analysis.className}">
                ${analysis.recommendation}
            </div>
            <div class="confidence">
                نسبة الثقة: ${analysis.confidence}%
            </div>
            <div class="current-price">
                السعر الحالي: ${analysis.currentPrice}
            </div>
            <div class="analysis-details">
                <h4>📊 تحليل ${analysis.pair} - الإطار الزمني: ${analysis.timeframe}</h4>
                ${analysis.reasons.map(reason => `
                    <div class="detail-item">
                        <span>${reason}</span>
                    </div>
                `).join('')}
                <div class="timestamp">
                    آخر تحديث: ${analysis.timestamp}
                </div>
            </div>
        `;
        resultElement.style.display = 'block';
    }
});
