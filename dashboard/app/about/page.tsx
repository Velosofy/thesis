'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, ArrowLeft, Cpu, Database, GitBranch, Wind, Waves } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Button>
          </Link>
        </div>

        {/* Main Title */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-3">
            <Activity className="h-10 w-10 text-blue-600" />
            Tentang Proyek Ini
          </h1>
          <p className="text-gray-600 text-lg">
            Dashboard Penelitian Tugas Akhir
          </p>
        </div>

        {/* Thesis Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-blue-600" />
              Proyek Tugas Akhir
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Judul</h3>
              <p className="text-gray-700 leading-relaxed">
                <span className="font-medium">Pembuatan Prototipe dan Penggunaan Algoritma Random Forest untuk Penanganan Data yang Hilang dalam Sistem Deteksi Getaran dan CO</span>
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Gambaran Umum Proyek</h3>
              <p className="text-gray-700 leading-relaxed">
                Dashboard ini merupakan bagian dari proyek penelitian tugas akhir yang berfokus pada pengembangan sistem
                monitoring real-time untuk sensor lingkungan dengan kemampuan imputasi data yang cerdas. Sistem ini
                menggunakan algoritma machine learning Random Forest untuk menangani data sensor yang hilang, memastikan
                monitoring yang kontinyu dan andal bahkan ketika pembacaan sensor sementara tidak tersedia.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Hardware Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-green-600" />
              Komponen Hardware
            </CardTitle>
            <CardDescription>
              Komponen fisik yang mengumpulkan data sensor
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <div className="bg-blue-600 p-2 rounded-md">
                  <Cpu className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Mikrokontroler ESP32</h4>
                  <p className="text-sm text-gray-600">
                    Unit pemrosesan utama yang mengumpulkan dan mengirimkan data sensor. Menyediakan konektivitas WiFi
                    untuk streaming data real-time ke dashboard.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                <div className="bg-orange-600 p-2 rounded-md">
                  <Wind className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Sensor Karbon Monoksida MICS-5524</h4>
                  <p className="text-sm text-gray-600">
                    Mendeteksi kadar karbon monoksida (CO) dalam satuan parts per million (ppm). Menyediakan
                    monitoring kualitas udara secara kontinyu untuk mendeteksi potensi bahaya.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <div className="bg-green-600 p-2 rounded-md">
                  <Waves className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Sensor Getaran SW-18010P</h4>
                  <p className="text-sm text-gray-600">
                    Mengukur tingkat getaran di lingkungan sekitar. Berguna untuk mendeteksi pergerakan mekanis,
                    getaran struktural, atau aktivitas seismik.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Imputation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-purple-600" />
              Imputasi Data dengan Random Forest
            </CardTitle>
            <CardDescription>
              Penanganan cerdas untuk data sensor yang hilang
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Mengapa Perlu Imputasi Data?</h3>
              <p className="text-gray-700 leading-relaxed">
                Dalam implementasi sensor di dunia nyata, kehilangan data dapat terjadi karena berbagai faktor seperti
                gangguan jaringan, kerusakan sensor, masalah daya, atau interferensi lingkungan. Dashboard ini mengimplementasikan
                imputasi berbasis Random Forest untuk memprediksi dan mengisi nilai yang hilang, menjaga kontinuitas data
                dan keandalan analisis.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Cara Kerja Sistem</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold flex-shrink-0">•</span>
                  <span><strong>Pengumpulan Data:</strong> Sensor mengirimkan data secara kontinyu ke sistem</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold flex-shrink-0">•</span>
                  <span><strong>Deteksi Data Hilang:</strong> Sistem mengidentifikasi ketika pembacaan sensor tidak tersedia</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold flex-shrink-0">•</span>
                  <span><strong>Prediksi Random Forest:</strong> Model machine learning memprediksi nilai yang hilang berdasarkan pola historis dan korelasi</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold flex-shrink-0">•</span>
                  <span><strong>Visualisasi:</strong> Dashboard menampilkan data aktual dan data imputasi dengan indikator yang jelas</span>
                </li>
              </ul>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Status Data di Dashboard</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-blue-600"></div>
                  <span className="text-gray-700"><strong>Garis Kontinyu:</strong> Pembacaan sensor aktual atau nilai imputasi</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-gray-700"><strong>Titik Oranye:</strong> Titik data CO yang diimputasi</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                  <span className="text-gray-700"><strong>Titik Merah:</strong> Titik data getaran yang diimputasi</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-red-500"></div>
                  <span className="text-gray-700"><strong>Titik Merah Besar:</strong> Data benar-benar hilang (tidak ada nilai aktual atau imputasi)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Stack */}
        <Card>
          <CardHeader>
            <CardTitle>Teknologi yang Digunakan</CardTitle>
            <CardDescription>
              Tools dan framework yang digunakan dalam proyek ini
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Hardware</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Mikrokontroler ESP32</li>
                  <li>• Sensor CO MICS-5524</li>
                  <li>• Sensor Getaran SW-18010P</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Frontend/Web</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Next.js 15 + TypeScript</li>
                  <li>• Tailwind CSS</li>
                  <li>• ShadCN UI</li>
                  <li>• Recharts (Visualisasi Data)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Backend</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Spring Boot</li>
                  <li>• PostgreSQL</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Machine Learning</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Python</li>
                  <li>• Algoritma MissForest (Random Forest)</li>
                  <li>• Imputasi Data Real-time</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-4">
          <p>Proyek Penelitian Tugas Akhir • Imputasi Data dengan Random Forest</p>
          <p className="mt-1">Sistem Sensor ESP32 + MICS-5524 + SW-18010P</p>
        </div>
      </div>
    </div>
  );
}
