import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const LeafAnalysis = () => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  // Color palette (same as Home.jsx)
  const colors = {
    primary: '#1B4D3E',
    primaryDark: '#0D2818',
    primaryLight: '#27AE60',
    secondary: '#FFFFFF',
    background: '#F8FAF7',
    text: '#1B4D3E',
    textLight: '#5A7A73',
    border: '#D4E5DD',
    accent: '#D4AF37',
    warning: '#F39C12',
    danger: '#E74C3C',
    success: '#27AE60',
  };

  // Map disease to recommendation
  const diseaseRecommendations = {
    'Healthy': {
      icon: '✅',
      title: 'Plant is Healthy',
      description: 'Your pepper plant shows no signs of disease.',
      actions: ['Continue regular watering', 'Monitor weekly', 'Maintain proper spacing'],
      color: colors.success
    },
    'Footrot': {
      icon: '⚠️',
      title: 'Footrot Disease Detected',
      description: 'This is a fungal disease affecting the base of the plant.',
      actions: ['Remove infected plant parts', 'Improve soil drainage', 'Apply fungicide treatment', 'Avoid waterlogging'],
      color: colors.danger
    },
    'Pollu_Disease': {
      icon: '🚨',
      title: 'Pollu Disease Detected',
      description: 'Viral infection causing leaf curling and discoloration.',
      actions: ['Isolate affected plant', 'Remove diseased leaves', 'Control aphid vectors', 'Use insecticide if needed'],
      color: colors.warning
    },
    'Slow-Decline': {
      icon: '📉',
      title: 'Slow Decline Detected',
      description: 'Progressive weakening of plant vigor.',
      actions: ['Check soil moisture', 'Test soil pH and nutrients', 'Improve fertilization', 'Ensure proper drainage'],
      color: colors.warning
    },
    'Leaf_Blight': {
      icon: '🍂',
      title: 'Leaf Blight Detected',
      description: 'Fungal infection causing leaf spots and browning.',
      actions: ['Remove affected leaves', 'Improve air circulation', 'Reduce leaf wetness', 'Apply copper fungicide'],
      color: colors.danger
    },
    'Yellow_Mottle_Virus': {
      icon: '💛',
      title: 'Yellow Mottle Virus Detected',
      description: 'Viral infection causing yellow patterns on leaves.',
      actions: ['Remove infected plant if severe', 'Control insect vectors', 'Sanitize tools', 'Avoid spreading to other plants'],
      color: colors.danger
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }

      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError(null);
      setResult(null);
    }
  };

  const handlePredict = async () => {
    if (!image) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('image', image);

      const response = await axios.post(
        `${API_BASE_URL}/api/v1/predict/disease`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze image. Please try again.');
      console.error('Prediction error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDiseaseInfo = (diseaseName) => {
    return diseaseRecommendations[diseaseName] || {
      icon: '❓',
      title: 'Unknown Disease',
      description: 'Unable to identify the disease.',
      actions: ['Consult agricultural expert', 'Get professional diagnosis'],
      color: colors.textLight
    };
  };

  const resultInfo = result ? getDiseaseInfo(result.disease) : null;

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${colors.primaryLight} 0%, ${colors.primary} 100%)`,
      padding: '20px'
    }}>
      {/* Header */}
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 0'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: colors.secondary,
          cursor: 'pointer'
        }}
        onClick={() => navigate('/dashboard')}
        >
          <span style={{ fontSize: '28px' }}>🌱</span>
          <h1 style={{ margin: '0', fontSize: '24px', fontWeight: '800' }}>
            PiperSmart
          </h1>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '12px 24px',
            background: colors.secondary,
            color: colors.primary,
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
          }}
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Main Container */}
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: result ? '1fr 1fr' : '1fr',
        gap: '24px'
      }}>
        {/* Upload Section */}
        <div style={{
          background: colors.secondary,
          borderRadius: '16px',
          padding: '40px',
          boxShadow: `0 20px 60px rgba(27, 77, 62, 0.15)`
        }}>
          <h2 style={{
            color: colors.text,
            fontSize: '24px',
            fontWeight: '800',
            margin: '0 0 24px 0'
          }}>
            🔬 Pepper Leaf Disease Detector
          </h2>

          <p style={{
            color: colors.textLight,
            fontSize: '14px',
            margin: '0 0 24px 0',
            lineHeight: '1.6'
          }}>
            Upload a clear image of your pepper plant leaf. Our AI model will analyze it and detect any diseases.
          </p>

          {/* Image Upload Area */}
          <div style={{
            border: `2px dashed ${colors.border}`,
            borderRadius: '12px',
            padding: '40px',
            textAlign: 'center',
            marginBottom: '24px',
            backgroundColor: colors.background,
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = colors.primary;
            e.currentTarget.style.backgroundColor = `${colors.primary}08`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = colors.border;
            e.currentTarget.style.backgroundColor = colors.background;
          }}
          >
            <label style={{
              display: 'block',
              cursor: 'pointer'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📤</div>
              <div style={{
                color: colors.text,
                fontSize: '18px',
                fontWeight: '600',
                marginBottom: '8px'
              }}>
                Click to upload or drag image
              </div>
              <div style={{
                color: colors.textLight,
                fontSize: '14px'
              }}>
                PNG, JPG, or JPEG (max 10MB)
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                disabled={loading}
                style={{
                  display: 'none'
                }}
              />
            </label>
          </div>

          {/* Preview */}
          {preview && (
            <div style={{
              marginBottom: '24px',
              position: 'relative'
            }}>
              <img
                src={preview}
                alt="Preview"
                style={{
                  width: '100%',
                  height: 'auto',
                  borderRadius: '12px',
                  border: `2px solid ${colors.border}`,
                  maxHeight: '300px',
                  objectFit: 'cover'
                }}
              />
              <button
                onClick={() => {
                  setImage(null);
                  setPreview(null);
                  setResult(null);
                }}
                style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  background: colors.danger,
                  color: colors.secondary,
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  cursor: 'pointer',
                  fontSize: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div style={{
              background: `${colors.danger}15`,
              border: `2px solid ${colors.danger}`,
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '24px',
              color: colors.danger,
              fontSize: '14px'
            }}>
              ❌ {error}
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={handlePredict}
            disabled={!image || loading}
            style={{
              width: '100%',
              padding: '16px',
              background: image ? colors.primary : `${colors.primary}55`,
              color: colors.secondary,
              border: 'none',
              borderRadius: '12px',
              cursor: image ? 'pointer' : 'not-allowed',
              fontWeight: '700',
              fontSize: '16px',
              transition: 'all 0.3s ease',
              boxShadow: image ? `0 4px 12px rgba(27, 77, 62, 0.3)` : 'none'
            }}
            onMouseEnter={(e) => {
              if (image) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(27, 77, 62, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (image) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(27, 77, 62, 0.3)';
              }
            }}
          >
            {loading ? '🔄 Analyzing...' : '🔍 Analyze Leaf'}
          </button>
        </div>

        {/* Results Section */}
        {result && resultInfo && (
          <div style={{
            background: colors.secondary,
            borderRadius: '16px',
            padding: '40px',
            boxShadow: `0 20px 60px rgba(27, 77, 62, 0.15)`,
            borderLeft: `4px solid ${resultInfo.color}`
          }}>
            <div style={{
              textAlign: 'center',
              marginBottom: '24px'
            }}>
              <div style={{
                fontSize: '64px',
                marginBottom: '16px'
              }}>
                {resultInfo.icon}
              </div>
              <h2 style={{
                color: resultInfo.color,
                fontSize: '24px',
                fontWeight: '800',
                margin: '0 0 12px 0'
              }}>
                {resultInfo.title}
              </h2>
              <div style={{
                fontSize: '18px',
                fontWeight: '700',
                color: colors.primary,
                marginBottom: '12px'
              }}>
                Confidence: {result.confidence}%
              </div>
            </div>

            <p style={{
              color: colors.textLight,
              fontSize: '14px',
              lineHeight: '1.6',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              {resultInfo.description}
            </p>

            {/* Recommendations */}
            <div style={{
              background: colors.background,
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '24px'
            }}>
              <h4 style={{
                color: colors.text,
                fontSize: '14px',
                fontWeight: '700',
                margin: '0 0 12px 0',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                📋 Recommended Actions
              </h4>
              <ul style={{
                margin: '0',
                paddingLeft: '20px',
                listStyle: 'none'
              }}>
                {resultInfo.actions.map((action, idx) => (
                  <li
                    key={idx}
                    style={{
                      color: colors.text,
                      fontSize: '13px',
                      marginBottom: '8px',
                      paddingLeft: '20px',
                      position: 'relative'
                    }}
                  >
                    <span style={{
                      position: 'absolute',
                      left: '0',
                      color: resultInfo.color
                    }}>
                      ✓
                    </span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>

            {/* All Predictions */}
            {result.all_predictions && (
              <div style={{
                background: colors.background,
                borderRadius: '12px',
                padding: '16px'
              }}>
                <h4 style={{
                  color: colors.text,
                  fontSize: '14px',
                  fontWeight: '700',
                  margin: '0 0 12px 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  📊 All Predictions
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {Object.entries(result.all_predictions).map(([disease, confidence]) => (
                    <div key={disease} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <div style={{
                        flex: 1,
                        minWidth: '100px',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: colors.text
                      }}>
                        {disease}
                      </div>
                      <div style={{
                        flex: 2,
                        height: '20px',
                        background: colors.border,
                        borderRadius: '10px',
                        overflow: 'hidden',
                        position: 'relative'
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${confidence}%`,
                          background: `linear-gradient(90deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`,
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                      <div style={{
                        width: '40px',
                        textAlign: 'right',
                        fontSize: '12px',
                        fontWeight: '700',
                        color: colors.primary
                      }}>
                        {confidence}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Analyze Another Button */}
            <button
              onClick={() => {
                setImage(null);
                setPreview(null);
                setResult(null);
              }}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '24px',
                background: colors.primaryLight,
                color: colors.secondary,
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px',
                transition: 'all 0.3s ease',
                boxShadow: `0 4px 12px rgba(39, 174, 96, 0.3)`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(39, 174, 96, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(39, 174, 96, 0.3)';
              }}
            >
              🔄 Analyze Another Leaf
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        maxWidth: '1000px',
        margin: '40px auto 0',
        textAlign: 'center',
        color: colors.secondary,
        opacity: '0.8'
      }}>
        <p style={{ fontSize: '12px', margin: '0' }}>
          Model Accuracy: 99.22% | 6 Disease Classes
        </p>
      </div>
    </div>
  );
};

export default LeafAnalysis;
