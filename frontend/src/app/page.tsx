"use client";

import { useState } from "react";
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Label,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [result, setResult] = useState<any>(null);

  const handleUpload = async () => {
    if (!file) return;
    setStatus("uploading");
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      // Updated endpoint to /upload/data
      const res = await fetch("http://localhost:8000/upload/data?course_id=DEMO_101", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Upload failed");
      }
      
      const data = await res.json();
      setResult(data);
      setStatus("success");
    } catch (e: any) {
      console.error(e);
      setStatus("error");
      alert("Analysis failed: " + e.message);
    }
  };

  return (
    <main className="container">
      <header style={{ marginBottom: '4rem', textAlign: 'center' }}>
        <div style={{ 
          fontSize: '0.875rem', 
          color: '#60a5fa', 
          fontWeight: 600, 
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          marginBottom: '1rem'
        }}>
          Transition Mode v0.2
        </div>
        <h1>Student Performance Analytics</h1>
        <p style={{ color: 'var(--text-dim)', maxWidth: '600px', margin: '0 auto' }}>
          Upload class CSV or Excel data to generate regression models and confidence intervals.
          Data is retained for 30 days pending FERPA compliance review.
        </p>
      </header>
      
      <div className="card">
        <div 
          className="upload-zone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
          {file ? (
            <div>
              <p style={{ fontWeight: 600, fontSize: '1.25rem' }}>{file.name}</p>
              <p style={{ color: 'var(--text-dim)' }}>Ready to process</p>
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: 600, fontSize: '1.25rem' }}>Drop CSV or Excel File</p>
              <p style={{ color: 'var(--text-dim)' }}>or click to browse</p>
            </div>
          )}
          <input 
            type="file" 
            accept=".csv, .xlsx, .xls"
            onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
          />
        </div>
        
        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <button 
            className="btn" 
            disabled={!file || status === 'uploading'}
            onClick={handleUpload}
            style={{ opacity: !file ? 0.5 : 1 }}
          >
            {status === 'uploading' ? 'Running Regression Analysis...' : 'Generate Models'}
          </button>
        </div>
        {status === 'error' && <p style={{ color: 'red', textAlign: 'center', marginTop: '1rem' }}>Analysis Failed. Check console/file format.</p>}
      </div>

      {result && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Analysis Results</h2>
            <div style={{ 
              background: result.model_confidence_r2 > 0.6 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)', 
              color: result.model_confidence_r2 > 0.6 ? '#34d399' : '#f87171',
              padding: '0.5rem 1rem',
              borderRadius: '999px',
              fontSize: '0.875rem',
              fontWeight: 600
            }}>
              Confidence Score (R²): {result.model_confidence_r2}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
            <div>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem' }}>Rows (Total / Valid)</p>
              <p style={{ fontSize: '2rem', fontWeight: 700 }}>
                {result.total_rows_uploaded} <span style={{fontSize: '1rem', color: 'var(--text-dim)'}}>/ {result.rows_processed}</span>
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem' }}>Model Status</p>
              <p style={{ fontSize: '1.25rem' }}>
                {result.rows_processed >= 5 
                  ? "Linear Regression Fit" 
                  : <span style={{color: '#f87171'}}>Insufficient Data (Need 5+)</span>}
              </p>
            </div>
          </div>


          <div style={{ marginTop: '3rem', marginBottom: '3rem' }}>
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Visual Analysis</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              
              {/* Chart 1: Study vs Grade */}
              <div className="card" style={{ height: '450px', padding: '1.5rem' }}>
                <h4 style={{ marginBottom: '1rem', textAlign: 'center', color: 'var(--foreground)' }}>Study Impact</h4>
                <div style={{ width: '100%', height: 'calc(100% - 40px)' }}>
                  <ResponsiveContainer>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis type="number" dataKey="study_hours" name="Study Hours" unit="h" stroke="var(--text-dim)">
                        <Label value="Study Hours" offset={-10} position="insideBottom" fill="var(--text-dim)" />
                      </XAxis>
                      <YAxis type="number" dataKey="current_grade" name="Grade" unit="%" stroke="var(--text-dim)">
                        <Label value="Grade (%)" angle={-90} position="insideLeft" fill="var(--text-dim)" />
                      </YAxis>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                        cursor={{ strokeDasharray: '3 3' }} 
                      />
                      <Legend verticalAlign="top" height={36}/>
                      <Scatter name="Actual Grades" data={result.chart_data} fill="#60a5fa" />
                      <Scatter 
                        name="Trend (Predicted)" 
                        data={result.chart_data?.map((d:any) => ({...d, current_grade: d.predicted_final}))} 
                        fill="#f87171" 
                        line 
                        lineType="fitting" 
                        shape="diamond" 
                      /> 
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>

               {/* Chart 2: Attendance vs Grade */}
               <div className="card" style={{ height: '450px', padding: '1.5rem' }}>
                <h4 style={{ marginBottom: '1rem', textAlign: 'center', color: 'var(--foreground)' }}>Attendance Impact</h4>
                <div style={{ width: '100%', height: 'calc(100% - 40px)' }}>
                   <ResponsiveContainer>
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis type="number" dataKey="attendance_pct" name="Attendance" unit="%" stroke="var(--text-dim)">
                        <Label value="Attendance (%)" offset={-10} position="insideBottom" fill="var(--text-dim)" />
                      </XAxis>
                      <YAxis type="number" dataKey="current_grade" name="Grade" unit="%" stroke="var(--text-dim)">
                         <Label value="Grade (%)" angle={-90} position="insideLeft" fill="var(--text-dim)" />
                      </YAxis>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                        cursor={{ strokeDasharray: '3 3' }} 
                      />
                      <Legend verticalAlign="top" height={36}/>
                      <Scatter name="Students" data={result.chart_data} fill="#34d399" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>

          <div style={{ marginTop: '3rem', marginBottom: '3rem' }}>
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Advanced Insights</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
              
              {/* Risk Segmentation */}
              <div className="card" style={{ padding: '1.5rem' }}>
                <h4 style={{ marginBottom: '1rem', textAlign: 'center', color: 'var(--foreground)' }}>Risk Distribution</h4>
                <div style={{ width: '100%', height: '300px' }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'High Risk (<60%)', value: result.chart_data?.filter((d:any) => d.predicted_final < 60).length || 0 },
                          { name: 'Monitor (60-75%)', value: result.chart_data?.filter((d:any) => d.predicted_final >= 60 && d.predicted_final < 75).length || 0 },
                          { name: 'Safe (>75%)', value: result.chart_data?.filter((d:any) => d.predicted_final >= 75).length || 0 },
                        ]}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                      >
                        <Cell fill="#f87171" /> {/* High Risk - Red */}
                        <Cell fill="#facc15" /> {/* Monitor - Yellow */}
                        <Cell fill="#34d399" /> {/* Safe - Green */}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Interactive Simulator */}
              <div className="card" style={{ padding: '1.5rem' }}>
                <h4 style={{ marginBottom: '1rem', color: 'var(--foreground)' }}>"What-If" Simulator</h4>
                <p style={{ color: 'var(--text-dim)', marginBottom: '2rem', fontSize: '0.875rem' }}>
                  Adjust parameters to see how the model predicts the final grade based on this class's data.
                </p>

                <Simulator 
                  intercept={result.model_params?.intercept || 0} 
                  coefStudy={result.model_params?.coefficients?.study_hours || 0}
                  coefAtt={result.model_params?.coefficients?.attendance_pct || 0}
                />
              </div>

            </div>
          </div>
          
          <h3>Sample Predictions</h3>
          <table>
            <thead>
              <tr>
                <th>Student ID (Masked)</th>
                <th>Predicted Final Grade</th>
              </tr>
            </thead>
            <tbody>
              {result.sample_prediction.map((row: any, i: number) => (
                <tr key={i}>
                  <td>{row.student_id}</td>
                  <td style={{ fontWeight: 600, color: '#60a5fa' }}>{row.predicted_final.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <p style={{ marginTop: '2rem', fontSize: '0.75rem', color: 'var(--text-dim)', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            DISCLAIMER: Prediction based SOLELY on reported hours. Actual results may vary based on prior knowledge and test difficulty.
          </p>

          <div style={{ marginTop: '4rem', padding: '2rem', background: 'rgba(0,0,0,0.2)', borderRadius: '1rem', border: '1px dashed var(--border)' }}>
            <h3 style={{ marginBottom: '1.5rem', opacity: 0.8 }}>Future Roadmap (Planned Features)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔌</div>
                <h4 style={{ marginBottom: '0.5rem' }}>LMS Integration</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>
                  Auto-sync grades from Canvas/Blackboard via LTI 1.3. Removes need for manual CSV uploads.
                </p>
                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Trigger: 50+ Instructors
                </div>
              </div>

              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🎓</div>
                <h4 style={{ marginBottom: '0.5rem' }}>Student Portal</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>
                  Direct student access to personalized study recommendations masked for privacy.
                </p>
                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#facc15', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Requires: Security Audit
                </div>
              </div>

              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📡</div>
                <h4 style={{ marginBottom: '0.5rem' }}>Real-Time Tracking</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>
                  Browser extension to automatically track study duration on course materials vs. self-reported time.
                </p>
                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Status: Research Phase
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Simulator({ intercept, coefStudy, coefAtt }: { intercept: number, coefStudy: number, coefAtt: number }) {
  const [study, setStudy] = useState(5);
  const [att, setAtt] = useState(85);

  const predicted = intercept + (study * coefStudy) + (att * coefAtt);
  // Clamp to 0-100
  const clamped = Math.min(100, Math.max(0, predicted));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>
      <div>
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <label style={{ fontWeight: 600 }}>Study Hours / Week</label>
            <span style={{ color: '#60a5fa' }}>{study} h</span>
          </div>
          <input 
            type="range" 
            min="0" max="20" step="0.5" 
            value={study}
            onChange={(e) => setStudy(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: '#60a5fa' }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <label style={{ fontWeight: 600 }}>Attendance</label>
            <span style={{ color: '#34d399' }}>{att}%</span>
          </div>
          <input 
            type="range" 
            min="0" max="100" step="1" 
            value={att}
            onChange={(e) => setAtt(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: '#34d399' }}
          />
        </div>
      </div>

      <div style={{ textAlign: 'center', background: 'var(--background)', padding: '2rem', borderRadius: '1rem', border: '1px solid var(--border)' }}>
        <p style={{ color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
          Predicted Grade
        </p>
        <div style={{ 
          fontSize: '3.5rem', 
          fontWeight: 800, 
          color: clamped >= 75 ? '#34d399' : clamped >= 60 ? '#facc15' : '#f87171',
          lineHeight: 1
        }}>
          {clamped.toFixed(1)}%
        </div>
        <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-dim)' }}>
           {clamped >= 60 ? 'Passing' : 'Failing'}
        </p>

        {/* Calculation Breakdown */}
        <div style={{ marginTop: '1.5rem', textAlign: 'left', background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '0.5rem', fontSize: '0.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
            <span style={{ color: 'var(--text-dim)' }}>Base Score (Intercept):</span>
            <span style={{ fontWeight: 600 }}>{intercept.toFixed(1)}%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
            <span style={{ color: 'var(--text-dim)' }}>+ Study Effect ({study}h):</span>
            <span style={{ fontWeight: 600, color: coefStudy >= 0 ? '#34d399' : '#f87171' }}>
              {(study * coefStudy).toFixed(1)}%
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem', marginBottom: '0.25rem' }}>
            <span style={{ color: 'var(--text-dim)' }}>+ Attendance Effect ({att}%):</span>
            <span style={{ fontWeight: 600, color: coefAtt >= 0 ? '#34d399' : '#f87171' }}>
              {(att * coefAtt).toFixed(1)}%
            </span>
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontStyle: 'italic', marginTop: '0.5rem' }}>
            * A high Base Score suggests grades are largely determined by factors not tracked here (e.g., prior knowledge).
          </div>
        </div>
      </div>
    </div>
  );
}
