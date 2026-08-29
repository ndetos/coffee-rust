// model_data.js - Generated from trained model
// DO NOT EDIT - Auto-generated from model.pkl

const MODEL_DATA = {
  "intercept": -0.42214940293692543,
  "coefficients": [
    0.33247806963118504,
    -0.659216858797998,
    0.5674951417360184,
    0.9349440819459518,
    -0.7411649692866231,
    0.27760248902494167,
    0.21424227151395933,
    -0.23491044689113716,
    -0.07973795521006025,
    0.184857044377372,
    0.21424544337606954,
    0.14421718456960378,
    -0.647245058374027,
    -0.022426055164460477,
    0.40239418438121155,
    0.02087736354073965,
    0.2209632403686715,
    0.8097392714818987,
    -0.004734685036932698,
    0.2893890721882644,
    -0.13603200853497388,
    -0.18577729059923515,
    0.03150020728100418,
    0.0,
    0.00539471181566471,
    -0.12930363000972853,
    0.023327593838181677,
    0.21424544337606935,
    0.2987299079290192,
    0.009396897131228377
  ],
  "feature_names": [
    "Daily_Relative_Humidity_pct",
    "Daily_Temperature_C",
    "Precipitation_mm_day",
    "Leaf_Wetness_hours_day",
    "Elevation_m",
    "Plant_age_years",
    "Shade_pct",
    "Fungicide_use",
    "Fungicide_freq_per_season",
    "Past_outbreak_history",
    "Lagged_incidence_prev_week",
    "NDVI",
    "Distance_to_nearest_infected_farm_m",
    "Coffee_variety_encoded",
    "RH_x_Temp",
    "Precip_x_LeafWetness",
    "Temp_x_LeafWetness",
    "Elevation_x_Humidity",
    "MtKenya_Risk",
    "Is_Nyeri",
    "Nyeri_x_Humidity",
    "Nyeri_x_Temp",
    "Nyeri_x_LeafWetness",
    "Nyeri_x_Risk",
    "Nyeri_Elevation",
    "Risk_Score",
    "Rust_Friendly",
    "Lagged_Risk",
    "Variety_Risk",
    "County_Risk"
  ],
  "scaler_mean": [
    74.81438451776651,
    19.26227538071066,
    4.827682741116751,
    11.553361675126904,
    1651.7057106598984,
    7.989822335025381,
    35.128807106598984,
    0.45101522842639596,
    1.1298223350253807,
    0.1766497461928934,
    0.18680203045685279,
    0.5854920050761421,
    806.8701776649746,
    1.5398477157360406,
    1441.3653995177665,
    57.70133614213198,
    222.49287171319796,
    123539.24760786802,
    0.12766497461928933,
    0.18413705583756346,
    13.827048223350255,
    3.4816624365482234,
    2.126676395939086,
    0.0,
    314.1460659898477,
    0.18141196286360511,
    0.46725888324873094,
    0.18680203045685279,
    0.3611625133023166,
    0.36088594043390737
  ],
  "scaler_scale": [
    8.061705187792915,
    2.3971187946232497,
    4.371776234846672,
    2.4462054902773773,
    289.94083558542974,
    5.614327481086391,
    17.550458657386127,
    0.4975947067181099,
    1.480336074103791,
    0.3813720143939245,
    0.38975252644986136,
    0.08240420333914628,
    810.8183163670599,
    1.2966908202838823,
    238.97932320088987,
    54.80153118294707,
    54.77764056986037,
    25421.013178692923,
    0.3337163898803077,
    0.38759592426267525,
    29.30811608617171,
    7.391494154794795,
    4.602650914247964,
    1.0,
    670.1878300316969,
    0.17796025839618954,
    0.4989268676608624,
    0.38975252644986136,
    0.041122056382011885,
    0.015906793503308668
  ]
};

// Helper function to make predictions
function predictWithModel(features) {
    // Scale features
    const scaled = [];
    for (let i = 0; i < MODEL_DATA.feature_names.length; i++) {
        const mean = MODEL_DATA.scaler_mean[i];
        const scale = MODEL_DATA.scaler_scale[i];
        const raw = features[MODEL_DATA.feature_names[i]] || 0;
        scaled.push((raw - mean) / scale);
    }
    
    // Calculate logit
    let logit = MODEL_DATA.intercept;
    for (let i = 0; i < scaled.length; i++) {
        logit += MODEL_DATA.coefficients[i] * scaled[i];
    }
    
    // Sigmoid
    const probability = 1 / (1 + Math.exp(-logit));
    return probability;
}
