"""
Deep Learning Model for Electricity Consumption Prediction
OAU Electricity Billing System

This script trains a neural network to predict electricity consumption
based on historical usage patterns, weather data, and seasonal factors.
"""

import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow import keras
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import json
from datetime import datetime, timedelta
import os

# Set random seeds for reproducibility
np.random.seed(42)
tf.random.set_seed(42)

class ElectricityConsumptionPredictor:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.feature_columns = []
        self.model_version = "v2.1.0"
        
    def generate_synthetic_data(self, n_samples=10000):
        """Generate synthetic electricity consumption data for training"""
        print("Generating synthetic training data...")
        
        # Date range for the last 3 years
        start_date = datetime.now() - timedelta(days=3*365)
        dates = pd.date_range(start=start_date, periods=n_samples, freq='D')
        
        data = []
        for i, date in enumerate(dates):
            # Base consumption with seasonal patterns
            base_consumption = 250 + 50 * np.sin(2 * np.pi * date.dayofyear / 365)
            
            # Day of week effect (higher on weekends)
            day_of_week_effect = 20 if date.weekday() >= 5 else 0
            
            # Hour of day effect (peak hours)
            hour = np.random.randint(0, 24)
            if 18 <= hour <= 22:  # Peak hours
                hour_effect = 40
            elif 6 <= hour <= 9:  # Morning peak
                hour_effect = 25
            else:
                hour_effect = 0
            
            # Weather effect (temperature)
            temp = 25 + 10 * np.sin(2 * np.pi * date.dayofyear / 365) + np.random.normal(0, 3)
            temp_effect = abs(temp - 25) * 2  # AC usage increases with temperature deviation
            
            # Random noise
            noise = np.random.normal(0, 15)
            
            # Calculate final consumption
            consumption = max(50, base_consumption + day_of_week_effect + hour_effect + temp_effect + noise)
            
            data.append({
                'date': date,
                'day_of_year': date.dayofyear,
                'day_of_week': date.weekday(),
                'month': date.month,
                'hour': hour,
                'temperature': temp,
                'is_weekend': 1 if date.weekday() >= 5 else 0,
                'is_peak_hour': 1 if 18 <= hour <= 22 else 0,
                'consumption': consumption,
                'meter_type': np.random.choice(['residential', 'commercial'], p=[0.8, 0.2]),
                'building_size': np.random.choice(['small', 'medium', 'large'], p=[0.5, 0.3, 0.2])
            })
        
        df = pd.DataFrame(data)
        print(f"Generated {len(df)} samples")
        return df
    
    def prepare_features(self, df):
        """Prepare features for training"""
        print("Preparing features...")
        
        # Create lag features (previous consumption values)
        df = df.sort_values('date')
        df['consumption_lag_1'] = df['consumption'].shift(1)
        df['consumption_lag_7'] = df['consumption'].shift(7)  # Same day last week
        df['consumption_lag_30'] = df['consumption'].shift(30)  # Same day last month
        
        # Rolling averages
        df['consumption_ma_7'] = df['consumption'].rolling(window=7).mean()
        df['consumption_ma_30'] = df['consumption'].rolling(window=30).mean()
        
        # Seasonal features
        df['sin_day_of_year'] = np.sin(2 * np.pi * df['day_of_year'] / 365)
        df['cos_day_of_year'] = np.cos(2 * np.pi * df['day_of_year'] / 365)
        df['sin_hour'] = np.sin(2 * np.pi * df['hour'] / 24)
        df['cos_hour'] = np.cos(2 * np.pi * df['hour'] / 24)
        
        # Encode categorical variables
        df['meter_type_encoded'] = self.label_encoder.fit_transform(df['meter_type'])
        
        # Select feature columns
        self.feature_columns = [
            'day_of_year', 'day_of_week', 'month', 'hour', 'temperature',
            'is_weekend', 'is_peak_hour', 'meter_type_encoded',
            'consumption_lag_1', 'consumption_lag_7', 'consumption_lag_30',
            'consumption_ma_7', 'consumption_ma_30',
            'sin_day_of_year', 'cos_day_of_year', 'sin_hour', 'cos_hour'
        ]
        
        # Remove rows with NaN values (due to lag features)
        df = df.dropna()
        
        print(f"Features prepared. Shape: {df.shape}")
        return df
    
    def build_model(self, input_dim):
        """Build the neural network model"""
        print("Building neural network model...")
        
        model = keras.Sequential([
            keras.layers.Dense(128, activation='relu', input_shape=(input_dim,)),
            keras.layers.Dropout(0.3),
            keras.layers.Dense(64, activation='relu'),
            keras.layers.Dropout(0.2),
            keras.layers.Dense(32, activation='relu'),
            keras.layers.Dense(16, activation='relu'),
            keras.layers.Dense(1, activation='linear')  # Regression output
        ])
        
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss='mse',
            metrics=['mae']
        )
        
        print("Model architecture:")
        model.summary()
        return model
    
    def train(self, df):
        """Train the model"""
        print("Training the model...")
        
        # Prepare features and target
        X = df[self.feature_columns].values
        y = df['consumption'].values
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y, test_size=0.2, random_state=42
        )
        
        # Build model
        self.model = self.build_model(X_train.shape[1])
        
        # Callbacks
        early_stopping = keras.callbacks.EarlyStopping(
            monitor='val_loss', patience=10, restore_best_weights=True
        )
        
        reduce_lr = keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss', factor=0.5, patience=5, min_lr=1e-6
        )
        
        # Train model
        history = self.model.fit(
            X_train, y_train,
            validation_data=(X_test, y_test),
            epochs=100,
            batch_size=32,
            callbacks=[early_stopping, reduce_lr],
            verbose=1
        )
        
        # Evaluate model
        y_pred = self.model.predict(X_test)
        mae = mean_absolute_error(y_test, y_pred)
        mse = mean_squared_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        print(f"\nModel Performance:")
        print(f"MAE: {mae:.2f} kWh")
        print(f"MSE: {mse:.2f}")
        print(f"R²: {r2:.4f}")
        print(f"Accuracy: {r2*100:.2f}%")
        
        return {
            'mae': mae,
            'mse': mse,
            'r2': r2,
            'accuracy': r2 * 100
        }
    
    def predict(self, features):
        """Make predictions"""
        if self.model is None:
            raise ValueError("Model not trained yet")
        
        features_scaled = self.scaler.transform(features)
        predictions = self.model.predict(features_scaled)
        return predictions.flatten()
    
    def save_model(self, model_dir='ai_models'):
        """Save the trained model and preprocessors"""
        os.makedirs(model_dir, exist_ok=True)
        
        # Save model
        model_path = os.path.join(model_dir, f'consumption_predictor_{self.model_version}.h5')
        self.model.save(model_path)
        
        # Save scaler
        scaler_path = os.path.join(model_dir, f'scaler_{self.model_version}.pkl')
        joblib.dump(self.scaler, scaler_path)
        
        # Save label encoder
        encoder_path = os.path.join(model_dir, f'label_encoder_{self.model_version}.pkl')
        joblib.dump(self.label_encoder, encoder_path)
        
        # Save feature columns and metadata
        metadata = {
            'model_version': self.model_version,
            'feature_columns': self.feature_columns,
            'created_at': datetime.now().isoformat(),
            'model_type': 'consumption_predictor'
        }
        
        metadata_path = os.path.join(model_dir, f'metadata_{self.model_version}.json')
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f, indent=2)
        
        print(f"Model saved to {model_dir}")
        return model_path
    
    def load_model(self, model_dir='ai_models'):
        """Load a trained model"""
        # Load metadata
        metadata_path = os.path.join(model_dir, f'metadata_{self.model_version}.json')
        with open(metadata_path, 'r') as f:
            metadata = json.load(f)
        
        self.feature_columns = metadata['feature_columns']
        
        # Load model
        model_path = os.path.join(model_dir, f'consumption_predictor_{self.model_version}.h5')
        self.model = keras.models.load_model(model_path)
        
        # Load scaler
        scaler_path = os.path.join(model_dir, f'scaler_{self.model_version}.pkl')
        self.scaler = joblib.load(scaler_path)
        
        # Load label encoder
        encoder_path = os.path.join(model_dir, f'label_encoder_{self.model_version}.pkl')
        self.label_encoder = joblib.load(encoder_path)
        
        print(f"Model loaded from {model_dir}")

def main():
    """Main training function"""
    print("Starting OAU Electricity Consumption Prediction Model Training")
    print("=" * 60)
    
    # Initialize predictor
    predictor = ElectricityConsumptionPredictor()
    
    # Generate synthetic data
    df = predictor.generate_synthetic_data(n_samples=15000)
    
    # Prepare features
    df = predictor.prepare_features(df)
    
    # Train model
    metrics = predictor.train(df)
    
    # Save model
    model_path = predictor.save_model()
    
    print("\n" + "=" * 60)
    print("Training completed successfully!")
    print(f"Model saved at: {model_path}")
    print(f"Final accuracy: {metrics['accuracy']:.2f}%")
    
    # Test prediction
    print("\nTesting prediction...")
    sample_features = df[predictor.feature_columns].iloc[:5].values
    predictions = predictor.predict(sample_features)
    actual = df['consumption'].iloc[:5].values
    
    print("Sample predictions vs actual:")
    for i, (pred, actual_val) in enumerate(zip(predictions, actual)):
        print(f"Sample {i+1}: Predicted={pred:.2f} kWh, Actual={actual_val:.2f} kWh")

if __name__ == "__main__":
    main()
