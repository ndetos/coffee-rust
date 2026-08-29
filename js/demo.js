// js/demo.js - WITH WORKFLOW STATE MANAGEMENT

// ============================================================
// 1. DOM Elements
// ============================================================

const inputs = {
    humidity: document.getElementById('humidity'),
    temperature: document.getElementById('temperature'),
    leafWetness: document.getElementById('leaf-wetness'),
    rainfall: document.getElementById('rainfall'),
    elevation: document.getElementById('elevation'),
    plantAge: document.getElementById('plant-age'),
    fungicide: document.querySelectorAll('.toggle-btn')
};

const displays = {
    humidity: document.getElementById('humidity-value'),
    temperature: document.getElementById('temperature-value'),
    leafWetness: document.getElementById('leaf-wetness-value'),
    rainfall: document.getElementById('rainfall-value'),
    elevation: document.getElementById('elevation-value'),
    plantAge: document.getElementById('plant-age-value')
};

let fungicideValue = 0;
let hasPredictionBeenRun = false;

// ============================================================
// 2. Feature Engineering (matches your Python notebook)
// ============================================================

function engineerFeatures(raw) {
    const humidity = parseFloat(raw.humidity);
    const temperature = parseFloat(raw.temperature);
    const leafWetness = parseFloat(raw.leafWetness);
    const rainfall = parseFloat(raw.rainfall);
    const elevation = parseFloat(raw.elevation);
    const plantAge = parseFloat(raw.plantAge);
    const fungicide = parseFloat(raw.fungicide);
    
    // Fixed values (from your dataset)
    const shadePct = 43.7;
    const fungicideFreq = fungicide > 0 ? 2 : 0;
    const pastOutbreak = 0;
    const laggedIncidence = 0;
    const ndvi = 0.626;
    const distance = 1067;
    const varietyEncoded = 0; // SL28
    const isNyeri = 1;
    
    // Calculate derived features
    const rhXTemp = humidity * temperature;
    const precipXLeafWetness = rainfall * leafWetness;
    const tempXLeafWetness = temperature * leafWetness;
    const elevationXHumidity = elevation * humidity;
    const nyeriXHumidity = isNyeri * humidity;
    const nyeriXTemp = isNyeri * temperature;
    const nyeriXLeafWetness = isNyeri * leafWetness;
    const nyeriXRisk = isNyeri * ((humidity / 100) * (leafWetness / 24) * (rainfall / 10));
    const nyeriElevation = isNyeri * elevation;
    const riskScore = (humidity / 100) * (leafWetness / 24) * (rainfall / 10);
    const rustFriendly = (temperature >= 15 && temperature <= 25 && humidity > 75) ? 1 : 0;
    const mtKenyaRisk = (elevation > 1800 && humidity > 75) ? 1 : 0;
    const laggedRisk = 0;
    
    // Calculate variety risk and county risk
    const varietyRisk = 0.36;
    const countyRisk = 0.34;
    
    return {
        'Daily_Relative_Humidity_pct': humidity,
        'Daily_Temperature_C': temperature,
        'Precipitation_mm_day': rainfall,
        'Leaf_Wetness_hours_day': leafWetness,
        'Elevation_m': elevation,
        'Plant_age_years': plantAge,
        'Shade_pct': shadePct,
        'Fungicide_use': fungicide,
        'Fungicide_freq_per_season': fungicideFreq,
        'Past_outbreak_history': pastOutbreak,
        'Lagged_incidence_prev_week': laggedIncidence,
        'NDVI': ndvi,
        'Distance_to_nearest_infected_farm_m': distance,
        'Coffee_variety_encoded': varietyEncoded,
        'RH_x_Temp': rhXTemp,
        'Precip_x_LeafWetness': precipXLeafWetness,
        'Temp_x_LeafWetness': tempXLeafWetness,
        'Elevation_x_Humidity': elevationXHumidity,
        'MtKenya_Risk': mtKenyaRisk,
        'Is_Nyeri': isNyeri,
        'Nyeri_x_Humidity': nyeriXHumidity,
        'Nyeri_x_Temp': nyeriXTemp,
        'Nyeri_x_LeafWetness': nyeriXLeafWetness,
        'Nyeri_x_Risk': nyeriXRisk,
        'Nyeri_Elevation': nyeriElevation,
        'Risk_Score': riskScore,
        'Rust_Friendly': rustFriendly,
        'Lagged_Risk': laggedRisk,
        'Variety_Risk': varietyRisk,
        'County_Risk': countyRisk
    };
}

// ============================================================
// 3. Prediction Using Actual Model
// ============================================================

function calculateRiskScore() {
    try {
        // Get raw inputs
        const raw = {
            humidity: parseFloat(inputs.humidity.value),
            temperature: parseFloat(inputs.temperature.value),
            leafWetness: parseFloat(inputs.leafWetness.value),
            rainfall: parseFloat(inputs.rainfall.value),
            elevation: parseFloat(inputs.elevation.value),
            plantAge: parseFloat(inputs.plantAge.value),
            fungicide: fungicideValue
        };
        
        // Engineer features
        const features = engineerFeatures(raw);
        
        // Check if model data is loaded
        if (typeof MODEL_DATA === 'undefined') {
            console.warn('MODEL_DATA not loaded! Using fallback.');
            return fallbackPrediction(raw);
        }
        
        // Scale features using the scaler from your model
        const scaled = [];
        for (const featureName of MODEL_DATA.feature_names) {
            const rawValue = features[featureName] || 0;
            const idx = MODEL_DATA.feature_names.indexOf(featureName);
            const mean = MODEL_DATA.scaler_mean[idx];
            const scale = MODEL_DATA.scaler_scale[idx];
            scaled.push((rawValue - mean) / scale);
        }
        
        // Calculate logit (linear combination)
        let logit = MODEL_DATA.intercept;
        for (let i = 0; i < scaled.length; i++) {
            logit += MODEL_DATA.coefficients[i] * scaled[i];
        }
        
        // Sigmoid
        const probability = 1 / (1 + Math.exp(-logit));
        return probability;
    } catch (error) {
        console.error('Error in calculateRiskScore:', error);
        return 0.5;
    }
}

// Fallback prediction if model data isn't loaded
function fallbackPrediction(raw) {
    const humidity = raw.humidity / 100;
    const leafWetness = raw.leafWetness / 24;
    const rainfall = raw.rainfall / 10;
    const elevation = raw.elevation / 2500;
    const temperature = raw.temperature / 30;
    
    let score = (humidity * 0.3 + leafWetness * 0.35 + rainfall * 0.15 + (1 - elevation) * 0.1 + (1 - Math.abs(temperature - 0.67)) * 0.1);
    if (raw.fungicide === 1) score *= 0.85;
    return Math.min(1, Math.max(0.1, score));
}

// ============================================================
// 4. Risk Level and Recommendations
// ============================================================

function getRiskLevel(probability) {
    const thresholds = {
        LOW: { max: 0.3, label: 'LOW RISK', action: 'Normal monitoring', color: '#2ECC71' },
        MEDIUM: { max: 0.6, label: 'MEDIUM RISK', action: 'Monitor closely', color: '#F39C12' },
        HIGH: { max: 1.0, label: 'HIGH RISK', action: 'Apply fungicide', color: '#E74C3C' }
    };
    
    if (probability < thresholds.LOW.max) {
        return { ...thresholds.LOW, level: 'LOW' };
    } else if (probability < thresholds.MEDIUM.max) {
        return { ...thresholds.MEDIUM, level: 'MEDIUM' };
    } else {
        return { ...thresholds.HIGH, level: 'HIGH' };
    }
}

function getRecommendations(riskLevel) {
    const recs = {
        LOW: [
            'Continue normal crop monitoring',
            'Maintain regular farming practices',
            'Check again in 7 days'
        ],
        MEDIUM: [
            'Monitor crop health daily',
            'Prepare fungicide for potential application',
            'Check weather forecast for favorable rust conditions'
        ],
        HIGH: [
            '⚠️ Apply fungicide TODAY',
            'Monitor for early signs of rust',
            'Remove infected leaves if spotted',
            'Check again in 3 days'
        ]
    };
    return recs[riskLevel] || recs.LOW;
}

// ============================================================
// 5. Update UI - ONLY called by Predict button
// ============================================================

function updatePrediction() {
    try {
        const probability = calculateRiskScore();
        const percentage = Math.round(probability * 100);
        const risk = getRiskLevel(probability);
        
        // Update workflow status
        hasPredictionBeenRun = true;
        updateWorkflowStatus(2, 'done');
        updateWorkflowStatus(3, 'active');
        document.getElementById('status-badge').textContent = '✅ Results Ready';
        document.getElementById('status-badge').className = 'panel-badge done';
        document.getElementById('status-message').innerHTML = 
            '<i class="fas fa-check-circle" style="color: #2ECC71;"></i> Results updated from AI model';
        
        // Update gauge
        const gaugeProgress = document.getElementById('gauge-progress');
        if (gaugeProgress) {
            const clamped = Math.min(100, Math.max(0, percentage));
            gaugeProgress.style.background = `conic-gradient(
                #E74C3C 0% ${clamped}%,
                #ecf0f1 ${clamped}% 100%
            )`;
        }
        
        // Update percentage display
        const riskPercentage = document.getElementById('risk-percentage');
        if (riskPercentage) {
            riskPercentage.textContent = `${percentage}%`;
        }
        
        // Update risk label
        const riskLabel = document.getElementById('risk-label');
        if (riskLabel) {
            riskLabel.textContent = risk.label;
            riskLabel.style.color = risk.color;
        }
        
        // Update prediction result
        const predictionResult = document.getElementById('prediction-result');
        if (predictionResult) {
            const isRustLikely = percentage > 50;
            predictionResult.textContent = isRustLikely ? 'Rust Likely' : 'Rust Unlikely';
            predictionResult.style.color = isRustLikely ? '#E74C3C' : '#2ECC71';
        }
        
        // Update confidence
        const confidenceResult = document.getElementById('confidence-result');
        if (confidenceResult) {
            let confidenceText, confidenceColor;
            if (percentage > 80 || percentage < 20) {
                confidenceText = 'High';
                confidenceColor = '#2ECC71';
            } else if (percentage > 60 || percentage < 40) {
                confidenceText = 'Medium';
                confidenceColor = '#F39C12';
            } else {
                confidenceText = 'Low';
                confidenceColor = '#E74C3C';
            }
            confidenceResult.textContent = confidenceText;
            confidenceResult.style.color = confidenceColor;
        }
        
        // Update recommendations
        const recs = getRecommendations(risk.level);
        const recList = document.getElementById('recommendation-list');
        if (recList) {
            recList.innerHTML = '';
            recs.forEach(rec => {
                const li = document.createElement('li');
                li.textContent = rec;
                recList.appendChild(li);
            });
        }
        
        // Update feature bars
        updateFeatureBars(probability);
        
        return { probability, percentage, risk };
    } catch (error) {
        console.error('Error in updatePrediction:', error);
        return null;
    }
}

function updateFeatureBars(probability) {
    try {
        const humidity = parseFloat(inputs.humidity.value);
        const leafWetness = parseFloat(inputs.leafWetness.value);
        const rainfall = parseFloat(inputs.rainfall.value);
        const elevation = parseFloat(inputs.elevation.value);
        const temperature = parseFloat(inputs.temperature.value);
        
        const features = [
            { name: 'Leaf Wetness', value: Math.min(100, (leafWetness / 24) * 100) },
            { name: 'Humidity', value: Math.min(100, humidity) },
            { name: 'Risk Score', value: Math.min(100, (humidity / 100) * (leafWetness / 24) * (rainfall / 10) * 100) },
            { name: 'Elevation Effect', value: Math.max(0, 100 - (elevation / 2500 * 100)) },
            { name: 'Temperature Effect', value: Math.max(0, 100 - Math.abs(temperature - 20) * 5) }
        ];
        
        const bars = document.querySelectorAll('.feature-bar');
        bars.forEach((bar, index) => {
            if (index < features.length) {
                const fill = bar.querySelector('.bar-fill');
                if (fill) {
                    const value = Math.min(100, Math.max(0, features[index].value));
                    fill.style.width = `${value}%`;
                    if (value > 70) fill.style.background = '#E74C3C';
                    else if (value > 40) fill.style.background = '#F39C12';
                    else fill.style.background = '#2ECC71';
                }
            }
        });
    } catch (error) {
        console.error('Error in updateFeatureBars:', error);
    }
}

// ============================================================
// 6. Workflow Status Management
// ============================================================

function updateWorkflowStatus(stepNumber, status) {
    const steps = document.querySelectorAll('.workflow-step');
    steps.forEach((step, index) => {
        const num = index + 1;
        step.classList.remove('active', 'done');
        if (num === stepNumber) {
            step.classList.add(status);
        } else if (num < stepNumber) {
            step.classList.add('done');
        }
    });
}

// ============================================================
// 7. Event Handlers - SLIDERS ONLY UPDATE DISPLAY VALUES
// ============================================================

// Sliders ONLY update the displayed values - NO prediction
Object.keys(inputs).forEach(key => {
    if (inputs[key] && inputs[key].type === 'range') {
        inputs[key].addEventListener('input', function() {
            const value = this.value;
            const display = displays[key];
            if (display) {
                const labels = {
                    humidity: `${value}%`,
                    temperature: `${value}°C`,
                    leafWetness: `${value} hrs`,
                    rainfall: `${value} mm`,
                    elevation: `${value} m`,
                    plantAge: `${value} years`
                };
                display.textContent = labels[key] || value;
            }
            // Reset workflow to show "adjust" step if prediction was run
            if (hasPredictionBeenRun) {
                hasPredictionBeenRun = false;
                updateWorkflowStatus(1, 'active');
                updateWorkflowStatus(2, '');
                updateWorkflowStatus(3, '');
                document.getElementById('status-badge').textContent = 'Step 2 → Step 3';
                document.getElementById('status-badge').className = 'panel-badge';
                document.getElementById('status-message').innerHTML = 
                    '<i class="fas fa-clock"></i> Adjust inputs and click "Predict Risk" to see results';
                
                // Reset results to waiting state
                document.getElementById('risk-percentage').textContent = '--%';
                document.getElementById('risk-label').textContent = 'WAITING FOR INPUT';
                document.getElementById('risk-label').style.color = '#95a5a6';
                document.getElementById('prediction-result').textContent = '—';
                document.getElementById('prediction-result').style.color = '#95a5a6';
                document.getElementById('confidence-result').textContent = '—';
                document.getElementById('confidence-result').style.color = '#95a5a6';
                
                // Reset gauge
                const gaugeProgress = document.getElementById('gauge-progress');
                if (gaugeProgress) {
                    gaugeProgress.style.background = 'conic-gradient(#bdc3c7 0% 50%, #ecf0f1 50% 100%)';
                }
                
                // Reset recommendation list
                const recList = document.getElementById('recommendation-list');
                if (recList) {
                    recList.innerHTML = `
                        <li style="color: var(--text-light); font-style: italic;">
                            Adjust your farm conditions and click "Predict Risk" to get personalized recommendations
                        </li>
                    `;
                }
                
                // Reset feature bars
                const bars = document.querySelectorAll('.feature-bar .bar-fill');
                bars.forEach(bar => {
                    bar.style.width = '0%';
                    bar.style.background = '#bdc3c7';
                });
            }
        });
    }
});

// Fungicide toggles - update the value but DO NOT predict
document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        fungicideValue = parseInt(this.dataset.value);
        // Reset workflow if prediction was run
        if (hasPredictionBeenRun) {
            hasPredictionBeenRun = false;
            updateWorkflowStatus(1, 'active');
            updateWorkflowStatus(2, '');
            updateWorkflowStatus(3, '');
            document.getElementById('status-badge').textContent = 'Step 2 → Step 3';
            document.getElementById('status-badge').className = 'panel-badge';
            document.getElementById('status-message').innerHTML = 
                '<i class="fas fa-clock"></i> Adjust inputs and click "Predict Risk" to see results';
            
            // Reset results
            document.getElementById('risk-percentage').textContent = '--%';
            document.getElementById('risk-label').textContent = 'WAITING FOR INPUT';
            document.getElementById('risk-label').style.color = '#95a5a6';
            document.getElementById('prediction-result').textContent = '—';
            document.getElementById('prediction-result').style.color = '#95a5a6';
            document.getElementById('confidence-result').textContent = '—';
            document.getElementById('confidence-result').style.color = '#95a5a6';
            
            const gaugeProgress = document.getElementById('gauge-progress');
            if (gaugeProgress) {
                gaugeProgress.style.background = 'conic-gradient(#bdc3c7 0% 50%, #ecf0f1 50% 100%)';
            }
            
            const recList = document.getElementById('recommendation-list');
            if (recList) {
                recList.innerHTML = `
                    <li style="color: var(--text-light); font-style: italic;">
                        Adjust your farm conditions and click "Predict Risk" to get personalized recommendations
                    </li>
                `;
            }
            
            const bars = document.querySelectorAll('.feature-bar .bar-fill');
            bars.forEach(bar => {
                bar.style.width = '0%';
                bar.style.background = '#bdc3c7';
            });
        }
    });
});

// ============================================================
// 8. PREDICT BUTTON - The ONLY trigger for predictions
// ============================================================

document.getElementById('predict-btn').addEventListener('click', function() {
    // Show loading state
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Running AI Model...';
    this.disabled = true;
    
    // Update workflow
    updateWorkflowStatus(2, 'active');
    document.getElementById('status-badge').textContent = '⏳ Processing';
    document.getElementById('status-badge').className = 'panel-badge';
    document.getElementById('status-message').innerHTML = 
        '<i class="fas fa-spinner fa-spin"></i> AI model is analyzing your farm conditions...';
    
    // Use setTimeout to allow UI to update
    setTimeout(() => {
        try {
            const result = updatePrediction();
            
            if (result) {
                const percentage = result.percentage;
                let emoji = '✅';
                if (percentage > 60) emoji = '⚠️';
                if (percentage > 80) emoji = '🚨';
                
                this.innerHTML = `${emoji} ${percentage}% - ${result.risk.label}`;
                this.style.background = getRiskColor(result.probability);
                this.style.borderColor = getRiskColor(result.probability);
                this.style.color = '#fff';
                
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-brain"></i> 🚀 Predict Risk';
                    this.style.background = '';
                    this.style.borderColor = '';
                    this.style.color = '';
                    this.disabled = false;
                }, 2500);
            } else {
                this.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
                setTimeout(() => {
                    this.innerHTML = '<i class="fas fa-brain"></i> 🚀 Predict Risk';
                    this.disabled = false;
                }, 1500);
            }
        } catch (error) {
            console.error('Error in button handler:', error);
            this.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-brain"></i> 🚀 Predict Risk';
                this.disabled = false;
            }, 1500);
        }
    }, 300);
});

// Helper function for risk color
function getRiskColor(probability) {
    if (probability < 0.3) return '#2ECC71';
    if (probability < 0.6) return '#F39C12';
    return '#E74C3C';
}

// ============================================================
// 9. Initialize - Load default values and initial state
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🌱 Coffee Rust AI Demo loading...');
    
    // Check if model data loaded
    if (typeof MODEL_DATA !== 'undefined') {
        console.log(`✅ Model loaded: ${MODEL_DATA.feature_names.length} features`);
        console.log(`   Intercept: ${MODEL_DATA.intercept.toFixed(4)}`);
    } else {
        console.warn('⚠️ MODEL_DATA not found. Using fallback prediction.');
    }
    
    // Set initial values for sliders
    const initialValues = {
        humidity: 82,
        temperature: 19,
        leafWetness: 14,
        rainfall: 2.5,
        elevation: 1748,
        plantAge: 10
    };
    
    Object.keys(initialValues).forEach(key => {
        if (inputs[key]) {
            inputs[key].value = initialValues[key];
            // Trigger the input event to update the display labels
            const event = new Event('input');
            inputs[key].dispatchEvent(event);
        }
    });
    
    // Set initial fungicide toggle
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        if (btn.dataset.value === '0') {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    fungicideValue = 0;
    
    // Set initial workflow state
    updateWorkflowStatus(1, 'active');
    
    console.log('✅ Demo ready - adjust conditions and click "Predict Risk"');
});
